"""
Bank Statement PDF to Excel Parser (Single Worksheet: "Bank Details")
Adapted from the universal parser v4 with PDF-only input, zero leftover temp files,
multi-strategy extraction, running-balance verification, and single-sheet Excel output.
"""

from collections import defaultdict
import io
import os
import re
import shutil
import tempfile
from typing import Optional

import pdfplumber
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font


# ---------------------------------------------------------------------------
# Date patterns & normalization
# ---------------------------------------------------------------------------

def clean_date_str(text: str) -> str:
    if not text:
        return ""
    t = str(text)
    t = t.replace("-\n", "-").replace("-\r\n", "-").replace("/\n", "/").replace("/\r\n", "/")
    return re.sub(r"[\s\n\r]+", " ", t).strip()


def is_full_date(text: str) -> bool:
    t = clean_date_str(text)
    if not t:
        return False
    return bool(
        re.match(r"^\d{1,2}[\s\-/]+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s\-/]+\d{2,4}$", t, re.IGNORECASE)
        or re.match(r"^\d{1,2}[-/.](?:0?[1-9]|1[0-2])[-/.]\d{2,4}$", t)
        or re.match(r"^\d{4}[-/.](?:0?[1-9]|1[0-2])[-/.]\d{1,2}$", t)
    )


def is_partial_date(text: str) -> bool:
    t = str(text or "").strip()
    return bool(re.match(r"^\d{1,2}[\s\-/]+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s\-/]*$", t, re.IGNORECASE))


YEAR_RE = re.compile(r"^\d{4}$")
AMOUNT_RE = re.compile(r"^[\d,]+\.\d{2}$")

_MONTHS = {
    m: i for i, m in enumerate(
        ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], 1
    )
}


# ---------------------------------------------------------------------------
# Sanitize & Amount helpers
# ---------------------------------------------------------------------------

def sanitize(value):
    if not isinstance(value, str):
        return value
    return re.sub(r"[^\x09\x0A\x0D\x20-\uD7FF\uE000-\uFFFD]", "", value)


def clean_amount(text) -> float:
    if text is None or text == "":
        return 0.0
    s = str(text).strip()
    if s in ("-", "--", "INR", "₹", "Rs", "Rs.", "NIL", "NA", "N/A"):
        return 0.0
    s = re.sub(r"[^\d.]", "", s)
    if s.count(".") > 1:
        parts = s.split(".")
        s = "".join(parts[:-1]) + "." + parts[-1]
    try:
        return round(float(s), 2)
    except ValueError:
        return 0.0


def signed_amount(text, is_balance: bool = False) -> float:
    s = str(text or "").strip()
    value = clean_amount(s)
    if not value:
        return 0.0
    u = s.upper().replace(" ", "")
    negative = (
        u.startswith("-")
        or u.endswith("-")
        or (u.startswith("(") and u.endswith(")"))
        or (is_balance and re.search(r"DR\.?$", u) is not None)
    )
    return -value if negative else value


def parse_date_value(text: str):
    t = clean_date_str(text)
    m = re.match(r"^(\d{1,2})[\s\-/]+([A-Za-z]{3})[a-z]*[\s\-/]+(\d{2,4})$", t)
    if m and m.group(2).lower() in _MONTHS:
        y = int(m.group(3))
        return (y + 2000 if y < 100 else y, _MONTHS[m.group(2).lower()], int(m.group(1)))
    m = re.match(r"^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$", t)
    if m:
        y = int(m.group(3))
        return (y + 2000 if y < 100 else y, int(m.group(2)), int(m.group(1)))
    m = re.match(r"^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$", t)
    if m:
        return (int(m.group(1)), int(m.group(2)), int(m.group(3)))
    return None


def orient_chronologically(transactions: list) -> list:
    dates = [parse_date_value(t.get("date", "")) for t in transactions]
    dates = [d for d in dates if d]
    if len(dates) >= 2 and dates[0] > dates[-1]:
        return transactions[::-1]
    return transactions


# ---------------------------------------------------------------------------
# Word lines & header detection
# ---------------------------------------------------------------------------

def words_to_lines(words: list, y_tolerance: int = 3) -> list:
    if not words:
        return []
    lines = []
    current_line = [words[0]]
    current_top = words[0]["top"]
    for word in words[1:]:
        if abs(word["top"] - current_top) <= y_tolerance:
            current_line.append(word)
        else:
            lines.append(sorted(current_line, key=lambda w: w["x0"]))
            current_line = [word]
            current_top = word["top"]
    lines.append(sorted(current_line, key=lambda w: w["x0"]))
    return lines


HEADER_NORM = {
    "date": "Date", "transaction date": "Date", "trans date": "Date",
    "value date": "Date", "date of transaction": "Date", "txn date": "Date",
    "posting date": "Date",
    "debit": "Debit", "debits": "Debit", "withdrawal": "Debit",
    "withdrawal (dr)": "Debit", "withdrawals": "Debit", "(dr)": "Debit", "dr": "Debit",
    "debit amount": "Debit", "amt dr": "Debit", "withdrawal amount": "Debit",
    "dr amount": "Debit", "dr.": "Debit",
    "credit": "Credit", "credits": "Credit", "deposit": "Credit",
    "deposit (cr)": "Credit", "deposits": "Credit", "(cr)": "Credit", "cr": "Credit",
    "credit amount": "Credit", "amt cr": "Credit", "deposit amount": "Credit",
    "cr amount": "Credit", "cr.": "Credit",
    "balance": "Balance", "available balance": "Balance", "closing balance": "Balance",
    "bal": "Balance", "running balance": "Balance", "net balance": "Balance",
    "transaction": "Details", "details": "Details", "narration": "Details",
    "particulars": "Details", "description": "Details", "remarks": "Details",
    "transaction details": "Details", "trans details": "Details", "txn details": "Details",
    "particular": "Details",
    "cheque no": "Cheque No", "cheque": "Cheque No", "check no": "Cheque No",
    "cheque / ref no": "Cheque No", "chq no": "Cheque No", "chq/ref no": "Cheque No",
    "chq no.": "Cheque No", "cheque no.": "Cheque No",
    "s.no": "S.No", "sno": "S.No", "sl.no": "S.No", "sr no": "S.No", "sr. no.": "S.No",
    "sl no": "S.No", "s.no.": "S.No",
    "transaction id": "Txn ID", "id": "Txn ID", "ref": "Txn ID", "ref no": "Txn ID",
    "reference no": "Txn ID", "txn id": "Txn ID", "tran id": "Txn ID", "journal no": "Txn ID",
    "amount": "Amount",
}

AMOUNT_KEYWORDS = {
    "debit", "debits", "credit", "credits", "balance",
    "withdrawal", "deposit", "amount", "(dr)", "(cr)", "dr", "cr",
    "amt", "amt dr", "amt cr", "closing", "opening",
}


def normalize_header(text: str) -> str:
    cleaned = re.sub(r"[\s\n\r]+", " ", str(text or "")).strip().lower()
    if cleaned in HEADER_NORM:
        return HEADER_NORM[cleaned]
    if "date" in cleaned:
        return "Date"
    if any(k in cleaned for k in ("withdrawal", "debit", "(dr)", " dr")):
        return "Debit"
    if any(k in cleaned for k in ("deposit", "credit", "(cr)", " cr")):
        return "Credit"
    if "balance" in cleaned or "bal" in cleaned:
        return "Balance"
    if any(k in cleaned for k in ("narration", "particular", "description", "details", "remark")):
        return "Details"
    if any(k in cleaned for k in ("cheque", "chq")):
        return "Cheque No"
    if any(k in cleaned for k in ("s.no", "sl.no", "sr no", "sno")):
        return "S.No"
    if any(k in cleaned for k in ("txn id", "ref no", "transaction id", "tran id")):
        return "Txn ID"
    return re.sub(r"[\s\n\r]+", " ", str(text or "")).strip().title()


def is_header_row(row: list) -> bool:
    if not row:
        return False
    cleaned = [re.sub(r"[\s\n\r]+", " ", str(c or "")).strip().lower() for c in row if c]
    has_date = any("date" in c for c in cleaned)
    has_amt_or_action = any(
        any(k in c for k in ("debit", "withdrawal", "dr", "credit", "deposit", "cr", "balance", "amount"))
        for c in cleaned
    )
    return has_date and has_amt_or_action


def detect_columns_from_words(words: list, page_width: float = 595.0) -> Optional[dict]:
    lines = words_to_lines(words, y_tolerance=5)
    best_headers = None
    best_score = 0

    for line_idx, line in enumerate(lines[:40]):
        texts_lower = [w["text"].lower().strip() for w in line]
        date_count = sum(1 for t in texts_lower if "date" in t)
        amount_count = sum(1 for t in texts_lower if t in AMOUNT_KEYWORDS)
        detail_count = sum(1 for t in texts_lower if any(k in t for k in ("detail", "narr", "part", "desc")))
        score = date_count * 10 + amount_count * 5 + detail_count * 2

        if score > best_score and date_count > 0 and amount_count > 0:
            header_words = []
            for w in line:
                t = w["text"].lower().strip()
                if t in HEADER_NORM or any(k in t for k in (
                    "date", "debit", "credit", "balance", "amount", "withdraw",
                    "deposit", "narr", "detail", "particular", "trans", "cheque",
                )):
                    header_words.append((normalize_header(w["text"]), w["x0"], w["x1"]))
            if len(header_words) >= 3:
                best_headers = header_words
                best_score = score

    if not best_headers:
        return None

    best_headers.sort(key=lambda x: x[1])
    boundaries = {}
    for i, (name, x0, x1) in enumerate(best_headers):
        if name in boundaries:
            continue
        x_left = 0.0 if i == 0 else (best_headers[i - 1][2] + x0) / 2.0
        x_right = page_width if i == len(best_headers) - 1 else (x1 + best_headers[i + 1][1]) / 2.0
        boundaries[name] = (max(0.0, round(x_left, 1)), round(x_right, 1))

    return boundaries if len(boundaries) >= 3 else None


def calibrate_col_bounds(raw_bounds: dict, words: list, num_scan: int = 150) -> dict:
    lines = words_to_lines(words, y_tolerance=3)
    amount_xs, date_xs, desc_xs = [], [], []

    for line in lines[:num_scan]:
        for w in line:
            t = w["text"]
            x = w["x0"]
            if AMOUNT_RE.match(t.replace(",", "")):
                amount_xs.append(x)
            elif is_partial_date(t) or is_full_date(t) or YEAR_RE.match(t):
                date_xs.append(x)
            elif len(t) >= 3 and ("/" in t or t.startswith("UPI")):
                desc_xs.append(x)

    if not amount_xs or not date_xs:
        return raw_bounds

    first_amt_x = min(amount_xs)
    date_cluster_x = min(date_xs)
    desc_in_gap = [x for x in desc_xs if date_cluster_x + 20 < x < first_amt_x]
    desc_start = min(desc_in_gap) if desc_in_gap else date_cluster_x + 50
    if desc_start >= first_amt_x:
        desc_start = date_cluster_x + 40

    new_bounds = {
        "Date": (max(0.0, date_cluster_x - 5), desc_start),
        "Details": (desc_start, first_amt_x),
    }
    for k, (xmin, xmax) in raw_bounds.items():
        if any(a in k for a in ("Debit", "Credit", "Balance", "(Dr)", "(Cr)", "Amount")):
            new_bounds[k] = (xmin, xmax)
        elif k not in ("Date", "Details") and xmax <= date_cluster_x:
            new_bounds[k] = (xmin, xmax)
    return new_bounds


# ---------------------------------------------------------------------------
# Strategy 1: Table extraction
# ---------------------------------------------------------------------------

def parse_via_tables(pdf) -> Optional[tuple]:
    all_rows = []
    detected_headers = None

    for page in pdf.pages:
        try:
            tables = page.extract_tables()
        except Exception:
            continue
        for table in (tables or []):
            for row in (table or []):
                if not row or all(not (c or "").strip() for c in row):
                    continue
                if detected_headers is None:
                    if is_header_row(row):
                        detected_headers = [
                            normalize_header(c) if c else f"Col{i}" for i, c in enumerate(row)
                        ]
                    continue
                if is_header_row(row):
                    continue
                row_dict = {
                    (detected_headers[i] if i < len(detected_headers) else f"Col{i}"): c
                    for i, c in enumerate(row)
                }
                all_rows.append(row_dict)

    if not detected_headers or not all_rows:
        return None
    return detected_headers, all_rows


def table_rows_to_transactions(headers: list, raw_rows: list) -> list:
    transactions = []
    current = None

    def find_col(*names):
        for n in names:
            for h in headers:
                if n.lower() in h.lower():
                    return h
        return None

    date_col = find_col("Date")
    detail_col = find_col("Detail", "Narration", "Particular", "Description", "Transaction Details")
    debit_col = find_col("Debit", "Withdrawal", "(Dr)", "Dr")
    credit_col = find_col("Credit", "Deposit", "(Cr)", "Cr")
    balance_col = find_col("Balance")
    amount_col = find_col("Amount")

    def flush():
        if current:
            raw_details = " ".join(filter(None, current["details"]))
            current["details"] = sanitize(" ".join(raw_details.split()).strip())
            transactions.append(current)

    for row in raw_rows:
        raw_date = row.get(date_col, "") or ""
        cleaned_date = clean_date_str(raw_date)

        if is_full_date(cleaned_date):
            flush()
            deb = signed_amount(row.get(debit_col, "")) if debit_col else 0.0
            crd = signed_amount(row.get(credit_col, "")) if credit_col else 0.0
            bal = signed_amount(row.get(balance_col, ""), is_balance=True) if balance_col else 0.0
            amt = signed_amount(row.get(amount_col, "")) if amount_col else 0.0

            if amt != 0 and deb == 0.0 and crd == 0.0:
                if amt < 0:
                    deb = abs(amt)
                else:
                    deb = amt
            if deb < 0 or crd < 0:
                deb, crd = max(deb, 0.0) + max(-crd, 0.0), max(crd, 0.0) + max(-deb, 0.0)

            raw_detail = str(row.get(detail_col, "") or "") if detail_col else ""
            current = {
                "date": cleaned_date,
                "details": [raw_detail] if raw_detail.strip() else [],
                "debit": round(deb, 2),
                "credit": round(crd, 2),
                "balance": round(bal, 2),
            }
        elif current is not None and detail_col:
            raw_d = str(row.get(detail_col, "") or "").strip()
            if raw_d:
                current["details"].append(raw_d)

    flush()
    return transactions


# ---------------------------------------------------------------------------
# Strategy 2a: Anchored multi-line rows (e.g., IOB / value-date two-line rows)
# ---------------------------------------------------------------------------

def parse_via_anchored_rows(pdf) -> Optional[list]:
    amt_tok = re.compile(r"^[\d,]+\.\d{2}$")
    paren_date = re.compile(r"^\((.+)\)$")
    anchors_x = None
    detail_min_x = 100.0
    detail_max_x = None
    rows = []

    for page in pdf.pages:
        try:
            words = page.extract_words(keep_blank_chars=False, x_tolerance=2, y_tolerance=2)
        except Exception:
            continue
        if not words:
            continue

        top_cut = 0.0
        hdr = {}
        for w in words:
            lt = w["text"].lower()
            for key in ("debit", "credit", "balance"):
                if lt.startswith(key) and w["x0"] > 300:
                    hdr[key.title()] = w
        if len(hdr) == 3:
            anchors_x = {k: v["x1"] for k, v in hdr.items()}
            top_cut = max(v["top"] for v in hdr.values()) + 14
            ref = [w for w in words if w["text"].lower() in ("ref", "cheque") and w["x0"] > 200]
            detail_max_x = (min(w["x0"] for w in ref) - 8) if ref else (hdr["Debit"]["x0"] - 130)
            dates = [w for w in words if is_full_date(w["text"]) and w["x0"] < 100 and w["top"] > top_cut]
            if dates:
                detail_min_x = min(w["x0"] for w in dates) + 40
        if anchors_x is None:
            return None

        footer_top = min(
            (w["top"] for w in words if w["text"].startswith(("Effective", "**This")) and w["top"] > top_cut),
            default=1e9,
        )
        body = [w for w in words if top_cut <= w["top"] < footer_top - 1]
        date_ws = sorted((w for w in body if is_full_date(w["text"]) and w["x0"] < 100), key=lambda w: w["top"])
        paren_ws = sorted((w for w in body if paren_date.match(w["text"]) and w["x0"] < 100), key=lambda w: w["top"])

        page_rows = []
        for dw in date_ws:
            comp = next((p for p in paren_ws if p["top"] > dw["top"] + 2), None)
            center = (dw["top"] + comp["top"]) / 2 if comp and comp["top"] - dw["top"] < 30 else dw["top"] + 5
            amounts = {}
            for w in body:
                if abs(w["top"] - dw["top"]) <= 8 and w["x0"] > 380 and amt_tok.match(w["text"]):
                    col = min(anchors_x, key=lambda k: abs(anchors_x[k] - w["x1"]))
                    if abs(anchors_x[col] - w["x1"]) <= 25:
                        amounts[col] = clean_amount(w["text"])
            page_rows.append({
                "date": clean_date_str(dw["text"]),
                "center": center,
                "debit": amounts.get("Debit", 0.0),
                "credit": amounts.get("Credit", 0.0),
                "balance": amounts.get("Balance", 0.0),
                "_lines": [],
            })

        if not page_rows:
            continue

        for w in body:
            if not (detail_min_x <= w["x0"] < detail_max_x):
                continue
            if paren_date.match(w["text"]) or is_full_date(w["text"]):
                continue
            row = min(page_rows, key=lambda r: abs(r["center"] - w["top"] - 2))
            row["_lines"].append(w)
        rows.extend(page_rows)

    transactions = []
    for r in rows:
        ws_ = sorted(r["_lines"], key=lambda w: (round(w["top"] / 3), w["x0"]))
        details = sanitize(" ".join(w["text"] for w in ws_))
        transactions.append({
            "date": r["date"],
            "details": " ".join(details.split()),
            "debit": r["debit"],
            "credit": r["credit"],
            "balance": r["balance"],
        })

    if len(transactions) <= 2:
        return None

    transactions = orient_chronologically(transactions)
    ok = checked = 0
    for prev, cur in zip(transactions, transactions[1:]):
        checked += 1
        if abs((prev["balance"] + cur["credit"] - cur["debit"]) - cur["balance"]) < 0.05:
            ok += 1
    if checked == 0 or ok / checked < 0.9:
        return None
    return transactions


# ---------------------------------------------------------------------------
# Strategy 2b: Word-position extraction
# ---------------------------------------------------------------------------

def parse_via_words(pdf) -> list:
    transactions = []
    current = None
    col_bounds = None

    def flush():
        nonlocal current
        if current is None:
            return
        raw_det = " ".join(current["details"]).strip()
        current["details"] = sanitize(" ".join(raw_det.split()).strip())
        transactions.append(current)
        current = None

    def x_to_col(x, pw=595):
        if col_bounds:
            for col_name, (x_min, x_max) in col_bounds.items():
                if x_min <= x < x_max:
                    return col_name
            return None
        if x < pw * 0.25:
            return "Date"
        if x < pw * 0.60:
            return "Details"
        if x < pw * 0.80:
            return "Debit"
        if x < pw * 0.90:
            return "Credit"
        return "Balance"

    for page in pdf.pages:
        try:
            words = page.extract_words(keep_blank_chars=False, x_tolerance=2, y_tolerance=2)
        except Exception:
            continue
        if not words:
            continue

        pw = page.width or 595.0
        if col_bounds is None:
            raw = detect_columns_from_words(words, page_width=pw)
            if raw:
                col_bounds = calibrate_col_bounds(raw, words, num_scan=150)

        for line in words_to_lines(words, y_tolerance=3):
            cols = defaultdict(list)
            for w in line:
                c = x_to_col(w["x0"], pw)
                if c:
                    cols[c].append(w["text"])

            date_raw = " ".join(cols["Date"]).strip() if "Date" in cols else ""
            detail_raw = " ".join(cols["Details"]).strip() if "Details" in cols else ""
            debit_raw = " ".join(w for w in cols.get("Debit", []) if w not in ("INR", "-", "₹")).strip()
            credit_raw = " ".join(w for w in cols.get("Credit", []) if w not in ("INR", "-", "₹")).strip()
            balance_raw = " ".join(w for w in cols.get("Balance", []) if w not in ("INR", "-", "₹")).strip()

            if date_raw.lower() in ("date", "transaction date"):
                continue
            if any(h in (date_raw + detail_raw).lower() for h in ("transaction details", "particulars", "cheque", "account summary")):
                continue

            if is_partial_date(date_raw):
                flush()
                current = {
                    "date": date_raw,
                    "details": [detail_raw] if detail_raw else [],
                    "debit": clean_amount(debit_raw),
                    "credit": clean_amount(credit_raw),
                    "balance": clean_amount(balance_raw),
                }
                continue

            if current is not None and is_partial_date(current["date"]):
                yr_match = YEAR_RE.match(date_raw.strip())
                if yr_match:
                    current["date"] = current["date"] + yr_match.group(0)
                    if detail_raw:
                        current["details"].append(detail_raw)
                    continue
                words_in_det = detail_raw.split()
                if words_in_det and YEAR_RE.match(words_in_det[0]):
                    current["date"] = current["date"] + words_in_det[0]
                    rem = " ".join(words_in_det[1:])
                    if rem:
                        current["details"].append(rem)
                    continue

            if is_full_date(date_raw):
                flush()
                current = {
                    "date": clean_date_str(date_raw),
                    "details": [detail_raw] if detail_raw else [],
                    "debit": clean_amount(debit_raw),
                    "credit": clean_amount(credit_raw),
                    "balance": clean_amount(balance_raw),
                }
                continue

            if current is not None and detail_raw:
                current["details"].append(detail_raw)
                if balance_raw and current["balance"] == 0:
                    current["balance"] = clean_amount(balance_raw)
                if debit_raw and current["debit"] == 0:
                    current["debit"] = clean_amount(debit_raw)
                if credit_raw and current["credit"] == 0:
                    current["credit"] = clean_amount(credit_raw)

    flush()
    return transactions


# ---------------------------------------------------------------------------
# Strategy 3: Raw Text fallback
# ---------------------------------------------------------------------------

def parse_via_text(pdf) -> list:
    all_lines = []
    for page in pdf.pages:
        try:
            text = page.extract_text() or ""
            all_lines.extend(sanitize(l) for l in text.splitlines())
        except Exception:
            continue

    transactions = []
    current = None
    current_amt_line = None
    in_activity = False

    amt_re = re.compile(r"(?:INR\s*)?([\d,]+\.\d{2})")
    line_date_re = re.compile(
        r"^(?:(?:\d+\s+)?(?:[A-Z0-9_-]+\s+)?)?(\d{1,2}[\s\-/]+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s\-/]+\d{2,4}|\d{1,2}[-/.](?:0?[1-9]|1[0-2])[-/.]\d{2,4})\s*(.*)",
        re.IGNORECASE,
    )

    def parse_amounts_smart(raw_line: str) -> tuple:
        amounts = [clean_amount(m) for m in amt_re.findall(raw_line)]
        if not amounts:
            return 0.0, 0.0, 0.0
        m = amt_re.search(raw_line)
        is_credit = False
        if m:
            after_first = raw_line[m.end():m.end() + 10]
            before_first = raw_line[max(0, m.start() - 10):m.start()]
            if not (re.search(r"-\s*(?:INR|\d)", after_first) or "-" in after_first):
                if "+" in after_first or "+" in before_first or re.search(r"\bCR\b", raw_line, re.I):
                    is_credit = True
                elif "-" in before_first and not re.search(r"\bDR\b", raw_line, re.I):
                    is_credit = True
        if len(amounts) == 1:
            return 0.0, 0.0, amounts[0]
        txn_amt = amounts[0]
        balance = amounts[-1]
        return (0.0, txn_amt, balance) if is_credit else (txn_amt, 0.0, balance)

    def flush():
        nonlocal current, current_amt_line
        if current is None:
            return
        raw_det = " ".join(current["details"]).strip()
        details = sanitize(" ".join(raw_det.split()).strip())
        debit, credit, balance = parse_amounts_smart(current_amt_line) if current_amt_line else (0.0, 0.0, 0.0)
        transactions.append({
            "date": sanitize(clean_date_str(current["date"])),
            "details": details,
            "debit": debit,
            "credit": credit,
            "balance": balance,
        })
        current = None
        current_amt_line = None

    for raw_line in all_lines:
        line = raw_line.strip()
        if not line:
            continue
        if any(h in line.upper() for h in ("ACCOUNT ACTIVITY", "ACCOUNT STATEMENT", "STATEMENT OF TRANSACTIONS")):
            in_activity = True
            continue
        if re.match(r"^(?:S\.no\s+)?Date\s+Transaction", line, re.IGNORECASE):
            in_activity = True
            continue
        if not in_activity:
            continue
        if re.match(r"^(Generated on|Ending Balance|Total\s+INR|Page\s+\d|Indian Bank)", line, re.IGNORECASE):
            continue
        if re.match(r"^\d+/\d+$", line):
            continue

        m = line_date_re.match(line)
        if m:
            flush()
            current = {"date": m.group(1).strip(), "details": []}
            rest = m.group(2).strip()
            if "INR" in rest or re.search(r"[\d,]+\.\d{2}", rest):
                current_amt_line = rest
                before = re.split(r"(?:INR\s*)?[\d,]+\.\d{2}", rest)[0].strip()
                if before and not re.match(r"^-?\s*$", before):
                    current["details"].append(before)
            elif rest:
                current["details"].append(rest)
            continue

        if current is None:
            continue
        if "INR" in line or re.search(r"[\d,]+\.\d{2}", line):
            current_amt_line = line
            before = re.split(r"(?:INR\s*)?[\d,]+\.\d{2}", line)[0].strip()
            if before and not re.match(r"^-?\s*$", before):
                current["details"].append(before)
        else:
            current["details"].append(line)

    flush()
    return transactions


# ---------------------------------------------------------------------------
# Strategy 4: Optional OCR fallback (only if Tesseract is installed on host)
# ---------------------------------------------------------------------------

def _tesseract_available() -> bool:
    try:
        import pytesseract
        if shutil.which("tesseract"):
            return True
        common_paths = [
            r"C:\Program Files\Tesseract-OCR\tesseract.exe",
            r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
            os.path.expanduser(r"~\AppData\Local\Programs\Tesseract-OCR\tesseract.exe"),
            os.path.expanduser(r"~\scoop\apps\tesseract\current\tesseract.exe"),
        ]
        for p in common_paths:
            if os.path.exists(p):
                pytesseract.pytesseract.tesseract_cmd = p
                return True
        return False
    except ImportError:
        return False


def _rapidocr_engine():
    try:
        from rapidocr_onnxruntime import RapidOCR
        return RapidOCR()
    except Exception:
        return None


def _ocr_available() -> bool:
    return _tesseract_available() or _rapidocr_engine() is not None


def _extract_ocr_words_from_image(img, use_tesseract: bool, rapid_engine):
    """Extract word-level bounding boxes [{text, x0, top, x1}] from a PIL image."""
    if use_tesseract:
        import pytesseract
        data = pytesseract.image_to_data(img, output_type=pytesseract.Output.DICT)
        return [
            {
                "text": data["text"][i].strip(),
                "x0": data["left"][i],
                "top": data["top"][i],
                "x1": data["left"][i] + data["width"][i],
            }
            for i in range(len(data["text"]))
            if data["text"][i].strip()
        ]

    import numpy as np
    result, _ = rapid_engine(np.array(img))
    words = []
    for item in (result or []):
        if not item or len(item) < 2:
            continue
        box, text = item[0], str(item[1] or "").strip()
        if not text:
            continue
        xs = [pt[0] for pt in box]
        ys = [pt[1] for pt in box]
        bx0, bx1 = min(xs), max(xs)
        btop = min(ys)
        tokens = text.split()
        if len(tokens) == 1:
            words.append({"text": text, "x0": bx0, "top": btop, "x1": bx1})
        else:
            # Split multi-word OCR box proportionally across its width
            total_chars = max(sum(len(t) for t in tokens), 1)
            span = bx1 - bx0
            cursor = bx0
            for tok in tokens:
                w_len = span * (len(tok) / total_chars)
                words.append({"text": tok, "x0": cursor, "top": btop, "x1": cursor + w_len})
                cursor += w_len
    return words


def parse_via_ocr(filepath: str) -> list:
    use_tesseract = _tesseract_available()
    rapid_engine = None if use_tesseract else _rapidocr_engine()
    if not use_tesseract and rapid_engine is None:
        return []
    try:
        import pypdfium2 as pdfium
    except ImportError:
        return []

    pdf = pdfium.PdfDocument(filepath)
    date_token_re = re.compile(
        r"^\d{1,2}[\s\-/]+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s\-/]+\d{2,4}$"
        r"|^\d{1,2}[-/.](?:0?[1-9]|1[0-2])[-/.]\d{2,4}$",
        re.IGNORECASE,
    )

    def clean_ocr_date(text: str) -> Optional[str]:
        t = str(text or "").strip("()[]{}|'\".,;: ")
        return clean_date_str(t) if date_token_re.match(t) else None

    def clean_ocr_amt(text: str) -> float:
        s = re.sub(r"^[§sS](?=[\d,])", "5", str(text or "").strip())
        s = re.sub(r",(\d{2})$", r".\1", s)
        s = re.sub(r"[^\d.]", "", s)
        if s.count(".") > 1:
            parts = s.split(".")
            s = "".join(parts[:-1]) + "." + parts[-1]
        try:
            return round(float(s), 2)
        except ValueError:
            return 0.0

    def is_ocr_amt(text: str) -> bool:
        s = re.sub(r"^[§sS](?=[\d,])", "5", str(text or "").strip())
        s = re.sub(r",(\d{2})$", r".\1", s)
        s = re.sub(r"^[^\d]+", "", s)
        return bool(re.match(r"^[\d,]+\.\d{2}$", s))

    pages_data = []
    for p_idx in range(len(pdf)):
        img = pdf[p_idx].render(scale=2.0).to_pil()
        page_h = img.height
        words = _extract_ocr_words_from_image(img, use_tesseract, rapid_engine)
        words.sort(key=lambda w: (w["top"], w["x0"]))
        lines = []
        for w in words:
            placed = False
            for line in lines:
                if abs(w["top"] - line["top"]) <= 12:
                    line["words"].append(w)
                    line["top"] = sum(x["top"] for x in line["words"]) / len(line["words"])
                    placed = True
                    break
            if not placed:
                lines.append({"top": w["top"], "words": [w]})
        lines.sort(key=lambda l: l["top"])
        for l in lines:
            l["words"].sort(key=lambda w: w["x0"])
        pages_data.append((page_h, lines))

    col_bounds = {}
    for _, lines in pages_data:
        for l in lines:
            tl = " ".join(w["text"] for w in l["words"]).lower()
            if "date" in tl and any(k in tl for k in ("debit", "credit", "balance", "parti", "withdraw")):
                hw = [
                    (normalize_header(w["text"]), w["x0"], w["x1"])
                    for w in l["words"]
                    if normalize_header(w["text"]) in ("Date", "Details", "Cheque No", "Debit", "Credit", "Balance", "Txn ID")
                ]
                if len(hw) >= 4:
                    hw.sort(key=lambda x: x[1])
                    for i, (name, x0, x1) in enumerate(hw):
                        if name in col_bounds:
                            continue
                        xl = 0.0 if i == 0 else (hw[i - 1][2] + x0) / 2.0
                        xr = 2000.0 if i == len(hw) - 1 else (x1 + hw[i + 1][1]) / 2.0
                        col_bounds[name] = (round(xl, 1), round(xr, 1))
                    break
        if len(col_bounds) >= 4:
            break

    date_max_x = col_bounds.get("Date", (0, 220))[1]
    debit_range = col_bounds.get("Debit", (700, 870))
    credit_range = col_bounds.get("Credit", (870, 1020))
    balance_min_x = col_bounds.get("Balance", (1020, 2000))[0]
    desc_range = col_bounds.get("Details", (350, 600))

    transactions = []
    current_txn = None
    unassigned = []

    for page_h, lines in pages_data:
        header_y = max(
            (l["top"] for l in lines
             if "date" in " ".join(w["text"] for w in l["words"]).lower()
             and any(k in " ".join(w["text"] for w in l["words"]).lower() for k in ("debit", "credit", "balance", "parti", "withdraw"))),
            default=0,
        )
        max_y = max(1450, int(page_h * 0.94))
        for l in lines:
            if l["top"] <= header_y + 15 or l["top"] >= max_y:
                continue
            tl_lower = " ".join(w["text"] for w in l["words"]).lower()
            if any(k in tl_lower for k in ("opening balance", "total debit", "total credit", "closing balance", "registered office", "statement of account", "customer id", "account no", "page ")):
                continue
            words = l["words"]
            date_str = next((clean_ocr_date(w["text"]) for w in words if w["x0"] < date_max_x and clean_ocr_date(w["text"])), None)
            d_w = [w["text"] for w in words if debit_range[0] <= w["x0"] < debit_range[1] and is_ocr_amt(w["text"])]
            c_w = [w["text"] for w in words if credit_range[0] <= w["x0"] < credit_range[1] and is_ocr_amt(w["text"])]
            b_w = [w["text"] for w in words if w["x0"] >= balance_min_x and is_ocr_amt(w["text"])]
            desc_w = [w["text"] for w in words if desc_range[0] <= w["x0"] < desc_range[1]]

            if date_str:
                if current_txn:
                    current_txn["details"] = sanitize(" ".join(" ".join(current_txn["details"]).split()))
                    transactions.append(current_txn)
                parts = list(unassigned)
                unassigned = []
                if desc_w:
                    parts.append(" ".join(desc_w))
                current_txn = {
                    "date": date_str,
                    "details": parts,
                    "debit": clean_ocr_amt(d_w[0]) if d_w else 0.0,
                    "credit": clean_ocr_amt(c_w[0]) if c_w else 0.0,
                    "balance": clean_ocr_amt(b_w[0]) if b_w else 0.0,
                }
            else:
                desc_str = " ".join(w["text"] for w in words if w["x0"] < debit_range[0]).strip()
                if current_txn:
                    if d_w and current_txn["debit"] == 0:
                        current_txn["debit"] = clean_ocr_amt(d_w[0])
                    if c_w and current_txn["credit"] == 0:
                        current_txn["credit"] = clean_ocr_amt(c_w[0])
                    if b_w and current_txn["balance"] == 0:
                        current_txn["balance"] = clean_ocr_amt(b_w[0])
                if desc_str:
                    if any(desc_str.startswith(k) or f"/{k}/" in desc_str for k in ("NEFT/", "IMPS/", "UPIICR/", "UPI/", "BB/CHQ", "IFT/", "RTGS/", "POS/")) and current_txn and (current_txn["debit"] > 0 or current_txn["credit"] > 0):
                        unassigned.append(desc_str)
                    elif unassigned:
                        unassigned.append(desc_str)
                    elif current_txn:
                        current_txn["details"].append(desc_str)
                    else:
                        unassigned.append(desc_str)

    if current_txn:
        current_txn["details"] = sanitize(" ".join(" ".join(current_txn["details"]).split()))
        transactions.append(current_txn)

    transactions = [t for t in transactions if not (t["debit"] == 0 and t["credit"] == 0 and t["balance"] == 0)]

    # Dynamic Account Type Detection & Balance Discrepancy Reconciliation (from v4)
    std_votes = 0
    od_votes = 0
    for i in range(1, len(transactions)):
        b_now = transactions[i].get("balance", 0)
        b_prev = transactions[i - 1].get("balance", 0)
        dr = transactions[i].get("debit", 0)
        cr = transactions[i].get("credit", 0)
        if b_now > 0 and b_prev > 0 and (dr > 0 or cr > 0):
            diff = round(b_now - b_prev, 2)
            if diff > 0:
                if cr > 0:
                    std_votes += 1
                if dr > 0:
                    od_votes += 1
            elif diff < 0:
                if dr > 0:
                    std_votes += 1
                if cr > 0:
                    od_votes += 1

    is_od = od_votes > std_votes

    # Pass 1: Forward propagate missing balances
    for i in range(1, len(transactions)):
        b_now = transactions[i].get("balance", 0)
        b_prev = transactions[i - 1].get("balance", 0)
        dr = transactions[i].get("debit", 0)
        cr = transactions[i].get("credit", 0)
        if b_now == 0 and b_prev > 0 and (dr > 0 or cr > 0):
            transactions[i]["balance"] = round(b_prev + (dr - cr if is_od else cr - dr), 2)

    # Pass 2: Backward propagate missing balances
    for i in range(len(transactions) - 2, -1, -1):
        b_now = transactions[i].get("balance", 0)
        b_next = transactions[i + 1].get("balance", 0)
        dr_next = transactions[i + 1].get("debit", 0)
        cr_next = transactions[i + 1].get("credit", 0)
        if b_now == 0 and b_next > 0 and (dr_next > 0 or cr_next > 0):
            transactions[i]["balance"] = round(b_next - (dr_next - cr_next if is_od else cr_next - dr_next), 2)

    # Pass 3: Reconcile any missing or misplaced debit/credit against exact balance movements
    for i in range(1, len(transactions)):
        b_now = transactions[i].get("balance", 0)
        b_prev = transactions[i - 1].get("balance", 0)
        if b_now > 0 and b_prev > 0:
            diff = round(b_now - b_prev, 2)
            dr = transactions[i].get("debit", 0)
            cr = transactions[i].get("credit", 0)
            expected_diff = (dr - cr) if is_od else (cr - dr)
            if abs(diff - expected_diff) > 0.05 or (dr == 0 and cr == 0 and diff != 0):
                if is_od:
                    if diff > 0:
                        transactions[i]["debit"] = diff
                        transactions[i]["credit"] = 0.0
                    else:
                        transactions[i]["credit"] = abs(diff)
                        transactions[i]["debit"] = 0.0
                else:
                    if diff > 0:
                        transactions[i]["credit"] = diff
                        transactions[i]["debit"] = 0.0
                    else:
                        transactions[i]["debit"] = abs(diff)
                        transactions[i]["credit"] = 0.0

    return transactions


# ---------------------------------------------------------------------------
# Inference, repair & reconciliation
# ---------------------------------------------------------------------------

def infer_debit_credit(transactions: list) -> list:
    if not transactions:
        return transactions
    all_debit = all(t.get("credit", 0) == 0 for t in transactions)
    all_credit = all(t.get("debit", 0) == 0 for t in transactions)
    if not (all_debit or all_credit):
        return transactions

    for i, txn in enumerate(transactions):
        amt = txn.get("debit", 0) if all_debit else txn.get("credit", 0)
        if amt == 0:
            continue
        bal_now = txn.get("balance", 0)
        bal_prev = transactions[i - 1].get("balance", 0) if i > 0 else None
        if bal_prev is not None and bal_prev > 0 and bal_now > 0:
            if round(bal_now - bal_prev, 2) > 0:
                txn["credit"] = amt
                txn["debit"] = 0.0
            else:
                txn["debit"] = amt
                txn["credit"] = 0.0
        else:
            txn["debit"] = amt
            txn["credit"] = 0.0
    return transactions


def repair_sides_from_balance_chain(transactions: list) -> list:
    def fits(prev, t, swapped=False):
        dr, cr = (t["credit"], t["debit"]) if swapped else (t["debit"], t["credit"])
        return abs(round(prev + cr - dr, 2) - t["balance"]) < 0.005

    pairs = [(transactions[i - 1], transactions[i]) for i in range(1, len(transactions))]
    if len(pairs) < 5:
        return transactions
    ok = sum(fits(p["balance"], t) for p, t in pairs)
    if ok < 0.8 * len(pairs):
        return transactions
    for p, t in pairs:
        if (t["debit"] or t["credit"]) and not fits(p["balance"], t) and fits(p["balance"], t, swapped=True):
            t["debit"], t["credit"] = t["credit"], t["debit"]
    return transactions


def validate_transactions(transactions: list) -> dict:
    if not transactions:
        return {
            "num_transactions": 0, "num_credits": 0, "num_debits": 0,
            "sum_credits": 0.0, "sum_debits": 0.0, "opening_balance": 0.0,
            "closing_balance": 0.0, "expected_change": 0.0, "actual_change": 0.0,
            "is_balanced": True, "balance_variance": 0.0,
        }

    credits = [t for t in transactions if t.get("credit", 0) > 0]
    debits = [t for t in transactions if t.get("debit", 0) > 0]
    sum_credits = round(sum(t.get("credit", 0) for t in credits), 2)
    sum_debits = round(sum(t.get("debit", 0) for t in debits), 2)
    closing_bal = round(transactions[-1].get("balance", 0), 2)

    std_opening = round(transactions[0].get("balance", 0) + transactions[0].get("debit", 0) - transactions[0].get("credit", 0), 2)
    std_expected = round(sum_credits - sum_debits, 2)
    std_actual = round(closing_bal - std_opening, 2)
    is_std_balanced = abs(std_expected - std_actual) < 0.10

    od_opening = round(transactions[0].get("balance", 0) - transactions[0].get("debit", 0) + transactions[0].get("credit", 0), 2)
    od_expected = round(sum_debits - sum_credits, 2)
    od_actual = round(closing_bal - od_opening, 2)
    is_od_balanced = abs(od_expected - od_actual) < 0.10

    if is_od_balanced and not is_std_balanced:
        opening_bal, expected_change, actual_change, is_balanced = od_opening, od_expected, od_actual, True
    else:
        opening_bal, expected_change, actual_change, is_balanced = std_opening, std_expected, std_actual, is_std_balanced

    return {
        "num_transactions": len(transactions),
        "num_credits": len(credits),
        "num_debits": len(debits),
        "sum_credits": sum_credits,
        "sum_debits": sum_debits,
        "opening_balance": opening_bal,
        "closing_balance": closing_bal,
        "expected_change": expected_change,
        "actual_change": actual_change,
        "is_balanced": is_balanced,
        "balance_variance": round(actual_change - expected_change, 2),
    }


# ---------------------------------------------------------------------------
# Single-Worksheet Excel Builder ("Bank Details" ONLY)
# ---------------------------------------------------------------------------

def build_bank_details_xlsx_bytes(transactions: list) -> bytes:
    """
    Creates an Excel workbook containing ONLY the 1st worksheet ("Bank Details"):
    Columns: Date | Transaction Details | Debit | Credit | Balance
    Plain uncolored format with frozen header row and =SUM(...) TOTAL formulas.
    """
    wb = Workbook()
    ws = wb.active
    ws.title = "Bank Details"

    headers = ["Date", "Transaction Details", "Debit", "Credit", "Balance"]
    hdr_font = Font(bold=True, size=11)

    for col_idx, col_name in enumerate(headers, start=1):
        cell = ws.cell(row=1, column=col_idx, value=col_name)
        cell.font = hdr_font
        cell.alignment = Alignment(horizontal="center", vertical="center")

    ws.row_dimensions[1].height = 26
    ws.freeze_panes = "A2"

    for row_idx, txn in enumerate(transactions, start=2):
        det = sanitize(str(txn.get("details", "") or ""))
        deb = round(float(txn.get("debit", 0) or 0), 2)
        crd = round(float(txn.get("credit", 0) or 0), 2)
        bal = round(float(txn.get("balance", 0) or 0), 2)

        row_values = [
            sanitize(str(txn.get("date", "") or "")),
            det,
            deb if deb != 0 else "",
            crd if crd != 0 else "",
            bal if (bal != 0 or deb != 0 or crd != 0) else "",
        ]
        for col_idx, val in enumerate(row_values, start=1):
            cell = ws.cell(row=row_idx, column=col_idx, value=val)
            if col_idx == 1:
                cell.alignment = Alignment(horizontal="center", vertical="top")
            elif col_idx == 2:
                cell.alignment = Alignment(horizontal="left", vertical="top", wrap_text=True)
            else:
                cell.alignment = Alignment(horizontal="right", vertical="top")
            if isinstance(val, (int, float)) and val != "":
                cell.number_format = "#,##0.00"

    ws.column_dimensions["A"].width = 15
    ws.column_dimensions["B"].width = 55
    ws.column_dimensions["C"].width = 16
    ws.column_dimensions["D"].width = 16
    ws.column_dimensions["E"].width = 16

    if transactions:
        total_row = len(transactions) + 2
        tot_cell = ws.cell(row=total_row, column=1, value="TOTAL")
        tot_cell.font = Font(bold=True)
        tot_cell.alignment = Alignment(horizontal="center", vertical="center")
        for col_idx, col_letter in ((3, "C"), (4, "D")):
            cell = ws.cell(row=total_row, column=col_idx, value=f"=SUM({col_letter}2:{col_letter}{total_row - 1})")
            cell.font = Font(bold=True)
            cell.alignment = Alignment(horizontal="right", vertical="center")
            cell.number_format = "#,##0.00"

    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


# ---------------------------------------------------------------------------
# Verification: the running balance is the proof that a parse is correct
# ---------------------------------------------------------------------------

def chain_report(transactions: list, printed: Optional[dict] = None) -> dict:
    """
    Check every row against the previous balance (and the statement's own printed
    totals when available). Returns {"verified", "ratio", "breaks", "problems"}.
    """
    pairs = list(zip(transactions, transactions[1:]))
    has_balance = any(t.get("balance", 0) for t in transactions)

    def bad(sign):
        return [
            c for p, c in pairs
            if abs(p["balance"] + sign * (c["credit"] - c["debit"]) - c["balance"]) >= 0.05
        ]

    breaks = min(bad(1), bad(-1), key=len)  # -1 = overdraft-style balances
    problems = []
    if not pairs or not has_balance:
        problems.append("no running balance to check the rows against")
    elif breaks:
        problems.append(f"{len(breaks)} row(s) do not match the running balance")

    printed = printed or {}
    if "opening" in printed and has_balance:
        t = transactions[0]
        if abs(printed["opening"] + t["credit"] - t["debit"] - t["balance"]) >= 0.05:
            problems.append(
                f"first row does not follow from the printed opening balance {printed['opening']:,.2f}"
            )
    if "closing" in printed and abs(printed["closing"] - transactions[-1]["balance"]) >= 0.05:
        problems.append(
            f"last balance differs from the printed closing balance {printed['closing']:,.2f}"
        )

    if "debit_count" in printed:
        for label, key in (("debit", "debit"), ("credit", "credit")):
            values = [t[key] for t in transactions if t[key] > 0]
            if len(values) != printed[f"{key}_count"] or abs(sum(values) - printed[f"{key}_total"]) >= 0.05:
                problems.append(
                    f"{label}s are {len(values)} rows / {sum(values):,.2f} but the statement prints "
                    f"{printed[f'{key}_count']} rows / {printed[f'{key}_total']:,.2f}"
                )

    ratio = 1 - len(breaks) / len(pairs) if pairs and has_balance else 0.0
    return {"verified": not problems, "ratio": ratio, "breaks": breaks, "problems": problems}


def find_printed_summary(pdf) -> Optional[dict]:
    """Extract statement-printed opening balance and (when present) Dr/Cr summary totals."""
    money = r"(-?[\d,]*\.\d{2})"
    found = {}
    first = pdf.pages[0].extract_text() or ""
    m = re.search(rf"OPENING\s+BALANCE\s*:?\s*(?:INR|Rs\.?)?\s*{money}(?!\s*Dr)", first, re.I)
    if m:
        found["opening"] = signed_amount(m.group(1), is_balance=True)

    for page in reversed(pdf.pages):
        text = page.extract_text() or ""
        if not re.search(r"Dr\s*Count\s*Cr\s*Count", text, re.I):
            continue
        m = re.search(rf"{money}\s+(\d+)\s+(\d+)\s+{money}\s+{money}\s+{money}", text)
        if m:
            found.update(
                opening=signed_amount(m.group(1)),
                debit_count=int(m.group(2)),
                credit_count=int(m.group(3)),
                debit_total=clean_amount(m.group(4)),
                credit_total=clean_amount(m.group(5)),
                closing=signed_amount(m.group(6)),
            )
        break
    return found or None


# ---------------------------------------------------------------------------
# Strategy 0: balance-proven rows (independent of column header names)
# ---------------------------------------------------------------------------

MONEY_TOKEN_RE = re.compile(r"^-?(?:\d{1,3}(?:,\d{2,3})*|\d+)\.\d{2}(?:\s?\(?(?:Cr|Dr)\.?\)?)?$", re.I)


def parse_via_balance_chain(pdf, opening: Optional[float] = None) -> Optional[list]:
    """
    A row is a line that starts with a date and holds at least two money values
    (amount ... balance). Reference numbers have no decimals, so they are never
    misread as money. Debit vs credit comes from how the running balance moved.
    """
    rows, current = [], None
    detail_left = ref_x = None

    for page in pdf.pages:
        try:
            words = page.extract_words(keep_blank_chars=False, x_tolerance=2, y_tolerance=2)
        except Exception:
            continue
        for line in words_to_lines(words, y_tolerance=3):
            if ref_x is None and any("date" in w["text"].lower() for w in line):
                ref_x = next(
                    (w["x0"] - 15 for w in line if re.match(r"(chq|cheque|ref)", w["text"], re.I)),
                    None,
                )
            if any(w["text"].upper().startswith("SUMMARY") for w in line):
                current = None

            money = [w for w in line if MONEY_TOKEN_RE.match(w["text"])]
            date, used = None, 0
            if line[0]["x0"] < (page.width or 595) * 0.25:
                for n in (1, 3):
                    cand = " ".join(w["text"] for w in line[:n])
                    if is_full_date(cand):
                        date, used = clean_date_str(cand), n
                        break

            if date and len(money) >= 2:
                text_words = [
                    w for w in line[used:]
                    if w not in money and not is_full_date(w["text"])
                ]
                if detail_left is None and text_words:
                    detail_left = text_words[0]["x0"]
                current = {
                    "date": date,
                    "details": [w["text"] for w in text_words if ref_x is None or w["x0"] < ref_x],
                    "balance": signed_amount(money[-1]["text"], is_balance=True),
                    "_amounts": [
                        (clean_amount(w["text"]), w["x1"])
                        for w in money[:-1]
                        if clean_amount(w["text"])
                    ],
                    "_limit": money[0]["x0"],
                }
                rows.append(current)
            elif (
                current is not None
                and detail_left is not None
                and abs(line[0]["x0"] - detail_left) <= 3
                and line[-1]["x1"] < current["_limit"]
            ):
                current["details"].extend(w["text"] for w in line)

    if len(rows) < 2 or any(len(r["_amounts"]) != 1 for r in rows):
        return None
    rows = orient_chronologically(rows)

    xs = {"debit": [], "credit": []}
    for prev, cur in zip(rows, rows[1:]):
        amount, x1 = cur["_amounts"][0]
        delta = cur["balance"] - prev["balance"]
        if abs(abs(delta) - amount) >= 0.05:
            return None
        side = "credit" if delta > 0 else "debit"
        cur["debit"], cur["credit"] = 0.0, 0.0
        cur[side] = amount
        xs[side].append(x1)

    if not xs["debit"] or not xs["credit"]:
        return None
    centre = {k: sum(v) / len(v) for k, v in xs.items()}
    if abs(centre["debit"] - centre["credit"]) < 5:
        return None
    amount, x1 = rows[0]["_amounts"][0]
    first = min(centre, key=lambda k: abs(centre[k] - x1))
    rows[0]["debit"], rows[0]["credit"] = 0.0, 0.0
    rows[0][first] = amount
    if centre["debit"] > centre["credit"]:
        for r in rows:
            r["debit"], r["credit"] = r["credit"], r["debit"]
    elif opening is not None:
        delta = rows[0]["balance"] - opening
        if abs(abs(delta) - amount) < 0.05:
            rows[0]["debit"], rows[0]["credit"] = (0.0, amount) if delta > 0 else (amount, 0.0)

    cleaned = []
    for r in rows:
        cleaned.append({
            "date": r["date"],
            "details": sanitize(" ".join(r["details"])),
            "debit": round(float(r["debit"]), 2),
            "credit": round(float(r["credit"]), 2),
            "balance": round(float(r["balance"]), 2),
        })
    return cleaned


# ---------------------------------------------------------------------------
# Public entrypoint for API
# ---------------------------------------------------------------------------

def convert_pdf_bytes_to_excel(pdf_bytes: bytes, password: Optional[str] = None) -> dict:
    """
    Parse a bank statement PDF (in-memory bytes) trying verified-first strategies:
    balance-chain -> tables -> anchored -> words -> text -> OCR fallback.
    Returns transactions, reconciliation, verification report, strategy name,
    and single-worksheet ("Bank Details") Excel bytes.
    """
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tf:
            tf.write(pdf_bytes)
            tmp_path = tf.name

        try:
            pdf_handle = pdfplumber.open(tmp_path, password=password or None)
        except Exception as e:
            msg = str(e)
            if "password" in msg.lower() or "pdfpasswordincorrect" in e.__class__.__name__.lower():
                raise ValueError("This PDF is password-protected or the password is incorrect.")
            raise ValueError(f"Could not open PDF file: {msg}")

        transactions = []
        strategy = "none"
        report = None

        with pdf_handle as pdf:
            printed = find_printed_summary(pdf)

            def _tables(p):
                res = parse_via_tables(p)
                if not res:
                    return []
                headers, raw_rows = res
                txns = table_rows_to_transactions(headers, raw_rows)
                if not txns or not any(t["debit"] or t["credit"] or t["balance"] for t in txns):
                    return []
                return repair_sides_from_balance_chain(orient_chronologically(infer_debit_credit(txns)))

            def _words(p):
                txns = parse_via_words(p)
                if not txns or not any(t["debit"] or t["credit"] or t["balance"] for t in txns):
                    return []
                return repair_sides_from_balance_chain(orient_chronologically(infer_debit_credit(txns)))

            strategies = [
                ("balance-chain", lambda p: parse_via_balance_chain(p, (printed or {}).get("opening"))),
                ("tables", _tables),
                ("anchored", parse_via_anchored_rows),
                ("words", _words),
                ("text", lambda p: repair_sides_from_balance_chain(orient_chronologically(infer_debit_credit(parse_via_text(p))))),
            ]

            best = ([], "none", None)
            best_score = None

            for name, fn in strategies:
                try:
                    txns = fn(pdf) or []
                except Exception:
                    continue
                if not txns:
                    continue
                rep = chain_report(txns, printed)
                if rep["verified"]:
                    transactions, strategy, report = txns, name, rep
                    break
                score = (rep["ratio"], len(txns))
                if best_score is None or score > best_score:
                    best, best_score = (txns, name, rep), score

            if not transactions and best[0]:
                transactions, strategy, report = best

        # Strategy 4: OCR fallback for scanned/image PDFs (Tesseract or RapidOCR)
        if not transactions and _ocr_available():
            try:
                txns = parse_via_ocr(tmp_path)
                if txns:
                    transactions = repair_sides_from_balance_chain(orient_chronologically(infer_debit_credit(txns)))
                    strategy = "ocr"
                    report = chain_report(transactions, None)
                    report["verified"] = False
                    report["problems"].append("read by OCR from a scanned PDF; compare with the original")
            except Exception:
                pass

        if not transactions:
            raise ValueError(
                "No transactions could be extracted from this PDF. "
                "Please ensure it is a text-based bank statement PDF (scanned image PDFs require OCR)."
            )

        reconciliation = validate_transactions(transactions)
        if report is None:
            report = chain_report(transactions, None)
        xlsx_bytes = build_bank_details_xlsx_bytes(transactions)
        return {
            "strategy": strategy,
            "transactions": transactions,
            "reconciliation": reconciliation,
            "verified": bool(report["verified"]),
            "verification_problems": list(report["problems"]),
            "xlsx_bytes": xlsx_bytes,
        }
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass

