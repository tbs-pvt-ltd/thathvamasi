import { COMPANY } from '../data/company.js';
import { breadcrumbs } from './components.js';

const contactBlock = (role) => `
  <p><strong>${COMPANY.legalName}</strong><br>${role ? `${role}<br>` : ''}${COMPANY.address}<br>
  Phone: <a href="${COMPANY.phoneHref}">${COMPANY.phone}</a>${COMPANY.emails.length ? `<br>
  Email: ${COMPANY.emails.map((e) => `<a href="mailto:${e}">${e}</a>`).join(' · ')}` : ''}</p>`;

const p = (...text) => text.map((t) => `<p>${t}</p>`).join('');
const ul = (...items) => `<ul>${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;

/** Renders a legal document with a linked table of contents. */
const document_ = (title, updated, sections) => `
  <section class="page-hero">
    <div class="wrap page-hero-grid solo">
      <div>
        ${breadcrumbs([['Home', '/'], [title]])}
        <h1>${title}</h1>
        <p class="lead">${updated}</p>
      </div>
    </div>
  </section>
  <section class="section">
    <div class="wrap legal">
      <nav class="toc" aria-label="On this page">
        <b>On this page</b>
        <ol>${sections.map(([heading], n) => `<li><a href="#s${n + 1}">${heading}</a></li>`).join('')}</ol>
      </nav>
      <article class="article">
        ${sections.map(([heading, body], n) => `<h2 id="s${n + 1}">${n + 1}. ${heading}</h2>${body}`).join('')}
      </article>
    </div>
  </section>`;

export const termsPage = () => document_('Terms and Conditions', 'Effective: December 2026', [
  ['Agreement and definitions', p(
    `These Terms and Conditions are a binding agreement between you (individually or on behalf of an entity, the "Client") and ${COMPANY.legalName} ("Thathvamasi", "we", "us").`,
    '"Services" means software development, digital marketing, software products, accounting, taxation, compliance and advisory work. "Proposal" means the written scope, quotation or agreement for a particular engagement. "Deliverables" means the work product we supply under a Proposal.',
    'By using this website or engaging our Services you accept these Terms. Where a Proposal conflicts with these Terms, the Proposal prevails.')],
  ['Use of this website', p('Website content is general information, not professional advice for your circumstances. Please do not rely on it without consulting us. You agree not to misuse the website, attempt unauthorised access or submit unlawful, false or harmful material through its forms.', 'Product screens and diagrams shown on the website are illustrations and may differ from what is delivered.')],
  ['Proposals and changes in scope', ul('Work begins after you approve a Proposal in writing and pay any agreed advance.', 'Quotations are valid for the period stated on them.', 'Requests outside the agreed scope are estimated and approved separately.', 'Timelines depend on timely information, approvals and access from the Client.')],
  ['Fees, taxes and payment', ul('Fees are payable per the milestones or monthly plan in the Proposal.', 'GST and other applicable taxes are charged in addition.', 'Government fees, challans, stamp duty, advertising spend, hosting, licences and other third-party costs are separate and payable in advance unless the Proposal says otherwise.', 'We may pause work on overdue accounts after notifying you.')],
  ['Cancellation and refunds', ul('Either party may cancel an engagement by written notice as set out in the Proposal.', 'Fees for work already performed, and costs already committed, remain payable.', 'Government fees and third-party charges already paid are not refundable by us.', 'Any other refund is as agreed in the Proposal.')],
  ['Client responsibilities', ul('Provide authentic and legally valid documents, records and information.', 'Ensure directors and partners hold valid digital signatures and updated KYC where required.', 'Provide approvals, OTP verifications, e-signatures and system access in good time.', 'Confirm you have the right to use any content, brand assets and data you give us.', 'Keep your own copies of records and review filings and deliverables presented for approval.')],
  ['Software, products and hosting', ul('Scope, acceptance, support and warranty for software are as stated in the Proposal.', 'Software products are licensed, not sold, unless agreed otherwise in writing.', 'Open-source and third-party components remain under their own licences.', 'Uptime of third-party cloud, payment, messaging or email services is outside our control.', 'The Client must keep user accounts and passwords secure.')],
  ['Digital marketing', ul('Search rankings, advertising performance, follower counts and lead volumes depend on third-party platforms and market conditions and are not guaranteed.', 'Platforms may reject advertisements or suspend accounts under their own policies.', 'Content is published after the approval process agreed with the Client.')],
  ['Accounting, tax and statutory services', p('Statutory services are delivered in conjunction with qualified Chartered Accountants, Company Secretaries and advocates where the law requires.') + ul('Approval timelines and outcomes for incorporation, name approval, trademark and GST registration and loan sanctions depend on government departments, registrars and banks.', 'Financial models, CMA data and projections rest on Client-provided accounts and assumptions; we do not guarantee investment or loan approval.', 'Penalties, interest or late fees caused by delayed or incorrect information from the Client are borne by the Client.')],
  ['Intellectual property', p('On full payment, rights in Deliverables created specifically for the Client pass to the Client as described in the Proposal. We retain our pre-existing tools, libraries, templates, products and know-how, and grant the Client the licence needed to use them within the Deliverables.', 'We may name the Client or show non-confidential work in our portfolio only with permission.')],
  ['Confidentiality and data protection', p('Each party keeps the other’s confidential information private and uses it only for the engagement, except where disclosure is required by law. We process personal data as described in our <a href="/privacy-policy.html">Privacy Policy</a> and applicable Indian law, including the Digital Personal Data Protection Act 2023.')],
  ['Warranties and limitation of liability', p('We perform Services with reasonable skill and care. Except as stated in a Proposal, no other warranty is given.', 'To the extent permitted by law, we are not liable for indirect or consequential loss, including loss of profit, data or business opportunity. Our total liability for a claim is limited to the professional fees paid to us for the Service giving rise to it.')],
  ['Termination and force majeure', p('Either party may terminate for a material breach that is not remedied within a reasonable period after written notice. Neither party is liable for delay caused by events beyond reasonable control, such as natural disasters, government action, portal outages or network failures.')],
  ['Governing law and disputes', p('These Terms are governed by the laws of India. The parties will first try to resolve a dispute through discussion. The competent courts in Coimbatore, Tamil Nadu have exclusive jurisdiction.')],
  ['Changes and contact', p('We may update these Terms; the effective date above shows the latest version. Continuing to use the website or Services means you accept the update.') + contactBlock('')]
]);

export const privacyPage = () => document_('Privacy Policy', 'Last updated: December 2026', [
  ['Introduction', p(`${COMPANY.legalName} ("Thathvamasi", "we") provides software development, digital marketing, software products, corporate advisory, incorporation, taxation, compliance and Virtual CFO services.`, 'We protect corporate records, personal identity information and financial documents entrusted to us, in line with the Digital Personal Data Protection Act 2023, the Information Technology Act 2000 and related rules in India.')],
  ['Information we collect', ul('<strong>Enquiries:</strong> name, company, email, phone number and message.', '<strong>Entity records:</strong> incorporation documents, agreements, PAN, TAN, GSTIN, Udyam certificates and balance sheets.', '<strong>Director and shareholder KYC:</strong> PAN, Aadhaar, passport, voter ID, DIN or DPIN, digital signature certificates and address proof.', '<strong>Financial and tax data:</strong> invoices, tax statements, challans, wage slips and ledgers.', '<strong>Client system data:</strong> data we access while building, hosting, supporting or marketing your systems.')],
  ['Why we process it', ul('To respond to enquiries and prepare proposals.', 'To prepare and submit statutory filings.', 'To prepare loan dossiers and financial projections.', 'To build, operate and support software, products and campaigns.', 'To issue receipts, notices and compliance reports.')],
  ['Disclosure and security', p('We do not sell or rent your data. We share it only with:') + ul('Statutory portals, with your authorisation.', 'Banks evaluating loan dossiers you ask us to submit.', 'Service providers such as hosting or advertising platforms needed to deliver your service.') + p('Documents are kept on access-controlled infrastructure with restricted staff access.')],
  ['Cookies and local storage', p('This website does not use advertising or analytics cookies. The staff admin area stores a sign-in token in the browser. Fonts are loaded from Google Fonts, which receives your IP address when it serves them.')],
  ['Retention and your rights', p('Statutory records are retained for the periods required under company and tax law. You may ask to access, correct or delete your personal information, subject to those obligations, or withdraw consent for enquiries.')],
  ['Grievance officer and contact', contactBlock('Attn: Grievance Officer')]
]);
