# Thathvamasi Business Solutions – Website

[![Build & Deploy](https://github.com/EgalaivaSoftskillsPrivateLimited/thathvamasi/actions/workflows/frontend-production.yml/badge.svg)](https://github.com/EgalaivaSoftskillsPrivateLimited/thathvamasi/actions/workflows/frontend-production.yml)

The public website and admin console for Thathvamasi Business Solutions, Coimbatore: software development, digital marketing, accounting and compliance, and software products (Payroll, ERP, CRM).

## Quick start

Requires Node.js 20 or later.

```bash
npm install
npm run dev          # http://localhost:5173 (add -- --host to open it from other devices)
npm run build        # production bundle in dist/
npm run preview      # serve dist/ locally
```

`build:prod` and `build:staging` build with `.env.production` and `.env.staging`.

## Editing the website

Public pages are generated from `site/` every time `npm run dev` or `npm run build` runs. Do not edit the generated `.html` files or `public/sitemap.xml`; they are git-ignored and rewritten on each run.

| To change | Edit |
| --- | --- |
| Services and products | `site/data/catalog.js` (accounting services: `site/data/finance.json`) |
| Service page details (process, deliverables, tools) | `site/data/details.js` |
| Phone, email, address, hours | `site/data/company.js` |
| Industries and articles | `site/data/content.js` |
| Client logos | `site/data/clients.js` and `public/images/clients/` |
| Page layout and sections | `site/templates/` (`pages.js`, `components.js`, `layout.js`, `legal.js`) |
| Styling | `src/styles/site.css` (tokens in `base.css`, admin in `admin.css`) |
| Behaviour (menu, sliders, forms) | `src/main.js` |
| Photos | `public/images/stock/` (file names match the slugs used in the templates) |

## Project layout

```
frontend/
├── site/
│   ├── generate.js        # renders every public page and the sitemap
│   ├── data/              # services, company details, industries, articles, clients
│   └── templates/         # page, component, layout and legal templates
├── src/
│   ├── main.js            # public site behaviour
│   ├── admin.js           # admin console
│   ├── lib/               # API client, CSV export, toasts
│   └── styles/            # base.css, site.css, admin.css
├── admin/index.html       # admin console (hand-written)
├── public/                # static files copied as-is (images, favicons, robots.txt)
├── nginx.conf, Dockerfile, docker-compose.yml, vercel.json, netlify.toml
└── DEPLOYMENT.md          # deployment guide and post-deploy checklist
```

## Backend

The contact form, articles and admin console talk to the FastAPI backend in `../backend` through `VITE_API_ENDPOINT` (in development, Vite proxies `/api` to `http://127.0.0.1:8000`). If the API is unreachable, the contact form offers WhatsApp and phone instead.

## Deployment

See [`DEPLOYMENT.md`](DEPLOYMENT.md). CI (`.github/workflows/frontend-production.yml`) builds and checks the bundle on every push to `main`, `client` and `staging`.
