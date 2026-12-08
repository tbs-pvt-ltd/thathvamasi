/**
 * Every service, product and practice on the site is defined here.
 * Add an entry and the page, menus, footer, sitemap and contact form pick it up.
 */
import { readFileSync } from 'node:fs';

const finance = JSON.parse(readFileSync(new URL('./finance.json', import.meta.url), 'utf8'));

const offer = (title, text, points) => ({ title, text, points });
const faq = (q, a) => ({ q, a });

/* ---------------------------------------------------------------- Software */
const software = [
  {
    slug: 'custom-software', icon: 'code', name: 'Custom Software Development',
    short: 'Systems shaped around how your business actually works.',
    h1: 'Software built around your business, not the other way round',
    intro: 'When off-the-shelf tools force your team into workarounds, we design and build the system you needed in the first place: portals, workflow engines, integrations and internal tools.',
    image: 'roadmap',
    highlights: ['Process mapping before a line of code', 'Working releases you can try early', 'Source code and documentation handed over'],
    offerings: [
      offer('Business web applications', 'Role-based portals that replace spreadsheets and email chains.', ['Approval workflows and audit trails', 'Customer, vendor and staff portals', 'Dashboards on live operational data', 'Role and permission management']),
      offer('Integrations & APIs', 'Make the systems you already pay for talk to each other.', ['Accounting and billing connectors', 'Payment gateway and bank file integration', 'WhatsApp, email and SMS automation', 'Documented REST APIs']),
      offer('Modernisation', 'Move ageing desktop or spreadsheet systems to the web without losing history.', ['Data clean-up and migration', 'Phased cut-over with parallel runs', 'Performance and security review', 'Ongoing maintenance and support'])
    ],
    faqs: [
      faq('How do you estimate a project?', 'We start with a short discovery: your process, users and the outcome you need. You receive a written scope split into milestones, each with its own price and timeline.'),
      faq('Who owns the code?', 'Ownership and licensing are written into the engagement agreement. For custom work we hand over source code and deployment notes.'),
      faq('Do you support the system after launch?', 'Yes. Maintenance covers fixes, updates, monitoring and small enhancements on an agreed monthly plan.')
    ]
  },
  {
    slug: 'web-development', icon: 'globe', name: 'Websites & E-commerce',
    short: 'Fast, search-ready sites and stores that earn their keep.',
    h1: 'Websites and online stores that load fast and convert',
    intro: 'Your website is your busiest salesperson. We design and build corporate sites, landing pages and e-commerce stores that are quick on mobile, easy to update and ready to be found.',
    image: 'studio',
    highlights: ['Mobile-first design', 'Search-friendly structure from day one', 'Analytics and lead tracking wired in'],
    offerings: [
      offer('Corporate websites', 'A clear story about what you do and why to choose you.', ['UX writing and page structure', 'Custom visual design', 'Editable content areas', 'Enquiry and WhatsApp capture']),
      offer('E-commerce', 'Catalogue, checkout and fulfilment that run themselves.', ['Product and stock management', 'UPI, card and net-banking payments', 'GST-ready invoices', 'Order and shipping notifications']),
      offer('Care plans', 'Keep the site secure, fast and current.', ['Hosting and SSL management', 'Backups and uptime monitoring', 'Speed optimisation', 'Content updates'])
    ],
    faqs: [
      faq('Can you redesign our existing website?', 'Yes. We keep what already ranks and works, redirect old addresses properly and rebuild the rest.'),
      faq('Will we be able to edit content ourselves?', 'Yes. We set up editable areas and walk your team through them at handover.')
    ]
  },
  {
    slug: 'mobile-apps', icon: 'phone', name: 'Mobile App Development',
    short: 'Android and iOS apps for customers and field teams.',
    h1: 'Mobile apps your customers and field teams will actually use',
    intro: 'From customer ordering apps to attendance and field-service tools, we build mobile apps that stay usable on patchy networks and sync cleanly with your back office.',
    image: 'apps',
    highlights: ['One codebase for Android and iOS where it fits', 'Offline-friendly data capture', 'Play Store and App Store release support'],
    offerings: [
      offer('Customer apps', 'Ordering, booking, loyalty and self-service.', ['Sign-in and profiles', 'Payments and receipts', 'Push notifications', 'In-app support']),
      offer('Field & operations apps', 'Put the system in the hands of people away from a desk.', ['Geo-tagged visits and attendance', 'Photo and signature capture', 'Offline entry with sync', 'Manager approvals']),
      offer('Product design', 'Test the idea before you fund the build.', ['User journeys', 'Clickable prototypes', 'Usability feedback rounds', 'Release roadmap'])
    ],
    faqs: [
      faq('Native or cross-platform?', 'We recommend cross-platform for most business apps and native only where device features or performance demand it.'),
      faq('Can the app connect to our ERP?', 'Yes, through an API. We build one if your current system does not offer it.')
    ]
  },
  {
    slug: 'cloud-devops', icon: 'cloud', name: 'Cloud & DevOps',
    short: 'Reliable hosting, deployments, backups and security.',
    h1: 'Cloud infrastructure that stays up and stays secure',
    intro: 'We move your applications to dependable cloud hosting, automate releases and put monitoring and backups in place so problems surface before your customers notice.',
    image: 'apps',
    highlights: ['Repeatable, automated deployments', 'Backups that are tested by restoring them', 'Access control and monitoring'],
    offerings: [
      offer('Migration', 'Move off the server under the desk.', ['Assessment and cost plan', 'Containerised deployment', 'Database migration', 'Planned cut-over']),
      offer('Automation', 'Release often without holding your breath.', ['CI/CD pipelines', 'Staging environments', 'Rollback procedures', 'Infrastructure documentation']),
      offer('Operations', 'Someone watching when you are not.', ['Uptime and error alerts', 'Patch management', 'Backup verification', 'Access reviews'])
    ],
    faqs: [
      faq('Which cloud do you work with?', 'We choose per project based on budget, data location needs and what your team already uses.'),
      faq('Can you manage hosting we already have?', 'Yes. We begin with a health and security review, then agree what to fix first.')
    ]
  },
  {
    slug: 'ai-automation', icon: 'spark', name: 'AI & Process Automation',
    short: 'Remove repetitive work from your teams.',
    h1: 'Put repetitive work on autopilot',
    intro: 'Invoice entry, follow-ups, report preparation, document search: we find the hours lost to repetition and automate them, with a person approving anything that matters.',
    image: 'cfo',
    highlights: ['Start with one measurable process', 'Human approval where it matters', 'Private handling of business data'],
    offerings: [
      offer('Workflow automation', 'Triggers, approvals and reminders that never forget.', ['Lead and payment follow-ups', 'Scheduled reports', 'Approval routing', 'WhatsApp and email flows']),
      offer('Document intelligence', 'Turn paperwork into structured data.', ['Invoice and bill capture', 'Reconciliation assistance', 'Searchable document store', 'Exception queues for review']),
      offer('AI assistants', 'Answers drawn from your own policies and records.', ['Internal knowledge assistant', 'Customer query triage', 'Drafting support', 'Access-controlled data'])
    ],
    faqs: [
      faq('Where should we start?', 'With the task your team repeats most and likes least. We measure the hours today, automate it, then measure again.'),
      faq('Is our data safe?', 'We agree where data is stored and who can access it before building, and write that into the engagement.')
    ]
  }
];

/* --------------------------------------------------------------- Marketing */
const marketing = [
  {
    slug: 'seo', icon: 'search', name: 'Search Engine Optimisation',
    short: 'Be found when buyers are already looking.',
    h1: 'Be the business your buyers find first',
    intro: 'We fix what stops search engines reading your site, build pages around real buyer questions and strengthen your local presence, then report on enquiries rather than vanity rankings.',
    image: 'marketing',
    highlights: ['Technical, content and local SEO', 'Monthly report tied to enquiries', 'No shortcuts that risk penalties'],
    offerings: [
      offer('Technical SEO', 'Make the site easy to crawl and quick to load.', ['Site audit and fixes', 'Core Web Vitals', 'Structured data', 'Redirect and index hygiene']),
      offer('Content', 'Answer the questions buyers type.', ['Keyword and intent research', 'Service and location pages', 'Articles and guides', 'On-page optimisation']),
      offer('Local search', 'Win the map results in your city.', ['Google Business Profile', 'Review request flows', 'Local citations', 'Location performance tracking'])
    ],
    faqs: [
      faq('How soon will we see results?', 'Technical fixes can help within weeks. Competitive rankings usually take several months of consistent work, and no honest agency can guarantee a position.'),
      faq('Do you write the content?', 'Yes. We draft it with input from your team so it is accurate, and you approve before publishing.')
    ]
  },
  {
    slug: 'performance-marketing', icon: 'target', name: 'Performance Marketing',
    short: 'Paid campaigns measured on leads and sales.',
    h1: 'Ad spend you can trace to revenue',
    intro: 'Search, social and marketplace campaigns set up with proper tracking, so every rupee is judged on the leads and orders it brings in.',
    image: 'cfo',
    highlights: ['Conversion tracking before spend', 'Weekly optimisation', 'Your ad accounts stay yours'],
    offerings: [
      offer('Search & display', 'Reach people at the moment of intent.', ['Campaign structure', 'Keyword and negative lists', 'Ad copy testing', 'Remarketing']),
      offer('Social advertising', 'Create demand with the right audience.', ['Audience research', 'Creative variants', 'Lead forms and landing pages', 'Budget pacing']),
      offer('Conversion optimisation', 'Get more from the traffic you already pay for.', ['Landing page builds', 'A/B testing', 'Form and checkout analysis', 'Lead quality feedback loop'])
    ],
    faqs: [
      faq('What budget do we need?', 'It depends on your market and goal. We suggest a modest test budget, learn the cost per lead and scale what works.'),
      faq('Who pays the ad platforms?', 'You pay platforms directly. Our management fee is separate and transparent.')
    ]
  },
  {
    slug: 'social-media', icon: 'chat', name: 'Social Media & Content',
    short: 'A consistent voice that builds trust.',
    h1: 'Show up consistently, and be worth following',
    intro: 'Planning, design, video and community replies handled on a calendar you approve, so your brand stays active even in your busiest month.',
    image: 'studio',
    highlights: ['Monthly content calendar', 'Design and short video', 'Replies and reputation monitoring'],
    offerings: [
      offer('Strategy', 'Decide what you want to be known for.', ['Audience and channel selection', 'Content themes', 'Brand voice guide', 'Competitor review']),
      offer('Production', 'Posts, reels and carousels that look like you.', ['Graphic design', 'Short-form video editing', 'Copywriting', 'Festival and campaign creatives']),
      offer('Community', 'Turn followers into conversations.', ['Comment and message replies', 'Lead hand-off to sales', 'Review monitoring', 'Monthly performance summary'])
    ],
    faqs: [
      faq('Which platforms should we be on?', 'Only the ones your buyers use. Two channels done well beat five done occasionally.'),
      faq('Can we approve posts before they go out?', 'Yes. You see the calendar in advance.')
    ]
  },
  {
    slug: 'branding-design', icon: 'pen', name: 'Branding & Design',
    short: 'Identity, collateral and interfaces that belong together.',
    h1: 'A brand people recognise and remember',
    intro: 'Logo, colour, type and the everyday material that carries them: brochures, packaging, presentations and product screens that all look like one company.',
    image: 'roadmap',
    highlights: ['Positioning before pixels', 'A usable brand guide', 'Print-ready and digital files'],
    offerings: [
      offer('Identity', 'The foundations of how you look and sound.', ['Positioning and naming support', 'Logo system', 'Colour and typography', 'Brand guidelines']),
      offer('Collateral', 'Material your sales team is proud to send.', ['Company profile and brochures', 'Pitch presentations', 'Packaging and signage', 'Email and document templates']),
      offer('UI/UX design', 'Interfaces that need no manual.', ['User research', 'Wireframes', 'Design system', 'Developer hand-off'])
    ],
    faqs: [
      faq('Can you refresh rather than replace our logo?', 'Yes. Often a careful refresh keeps recognition while fixing what no longer works.'),
      faq('Should we register the new brand?', 'We recommend a trademark search before you commit, and our compliance team can file it.')
    ]
  }
];

/* ----------------------------------------------------- Finance & compliance */
const financeMeta = [
  ['company-registration', 'building', 'Company Registration', 'Pvt Ltd, LLP and OPC formation.', 'roadmap', 'Set up the right legal structure for your business, with documents, digital signatures and MCA filing coordinated for you.'],
  ['gst-tax', 'receipt', 'GST & Income Tax', 'Registration, returns and reconciliation.', 'audit', 'GST registration and monthly returns, 2B reconciliation, income tax filing and replies to department notices.'],
  ['accounting-cfo', 'chart', 'Accounting & Virtual CFO', 'Books, MIS and cash-flow foresight.', 'cfo', 'Accurate cloud books, monthly management reporting and senior finance guidance without a full-time CFO hire.'],
  ['mca-compliance', 'check', 'MCA & ROC Compliance', 'Annual filings and director KYC.', 'advisors', 'Annual and event-based filings under the Companies Act and LLP Act, with board documentation kept in order.'],
  ['audit-assurance', 'shield', 'Audit & Assurance', 'Audit-ready files and control reviews.', 'audit', 'Internal audit, control assessment and complete audit dossiers coordinated with independent qualified auditors.'],
  ['tds-tcs', 'percent', 'TDS & TCS', 'Challans, returns and certificates.', 'finance-desk', 'Correct deduction, timely deposit, quarterly returns, certificates and correction statements.'],
  ['esi-epf', 'users', 'ESI & EPF', 'Statutory contributions and registers.', 'advisors', 'Employer registration, monthly ESI and EPF returns and inspection-ready wage records.'],
  ['trademark-ipr', 'badge', 'Trademark & Licensing', 'Protect your name; get permitted.', 'studio', 'Trademark search, filing and objection replies, plus the trade licences your premises need.'],
  ['financial-advisory', 'bank', 'Loans & Financial Advisory', 'CMA data and project reports.', 'finance-desk', 'CMA data, detailed project reports and lending advisory for working capital and expansion.']
];

const accounting = financeMeta.map(([slug, icon, name, short, image, intro]) => ({
  slug, icon, name, short, image, intro,
  h1: finance[slug].h1,
  highlights: finance[slug].offerings.map((o) => o.title),
  offerings: finance[slug].offerings,
  faqs: finance[slug].faqs
}));

/* ---------------------------------------------------------------- Products */
const products = [
  {
    slug: 'payroll', icon: 'wallet', name: 'Payroll', mock: 'payroll',
    short: 'Salaries, statutory deductions and payslips in one run.',
    h1: 'Payroll that closes on time, every month',
    intro: 'Attendance in, salaries out. The payroll system computes earnings, PF, ESI, professional tax and TDS, produces bank files and gives every employee a digital payslip.',
    highlights: ['PF, ESI, PT and TDS computation', 'Bank-ready disbursement files', 'Password-protected payslips'],
    offerings: [
      offer('Run payroll', 'A guided monthly cycle with checks before you pay.', ['Attendance and leave reconciliation', 'Loss-of-pay and overtime handling', 'Salary register and variance view', 'NEFT/RTGS batch files']),
      offer('Stay compliant', 'Statutory outputs without spreadsheet gymnastics.', ['EPF ECR file generation', 'ESI contribution reports', 'Quarterly Form 138 data and Form 130', 'Gratuity and full-and-final settlement']),
      offer('Serve your people', 'Fewer questions at the accounts desk.', ['Payslips by email and portal', 'Tax regime comparison', 'Leave balances', 'Salary revision history'])
    ],
    faqs: [
      faq('Can you run payroll for us instead?', 'Yes. Use the software yourself, or ask our accounts team to operate it as a managed service.'),
      faq('Does it work with our attendance device?', 'Most devices can export or sync data. We confirm yours during the demo.')
    ]
  },
  {
    slug: 'erp', icon: 'layers', name: 'ERP', mock: 'erp',
    short: 'Sales, purchase, stock and accounts on one record.',
    h1: 'One system for the whole operation',
    intro: 'Replace disconnected tools with a modular ERP covering purchase, inventory, sales, accounting and reporting, configured around your process.',
    highlights: ['Modular: adopt what you need first', 'GST-aware invoicing', 'Live stock and receivables'],
    offerings: [
      offer('Inventory & warehouse', 'Know what you have and where it is.', ['Real-time stock tracking', 'Reorder alerts', 'Multi-location and bin support', 'Batch and movement history']),
      offer('Purchase & sales', 'From quotation to payment without re-typing.', ['Vendor onboarding and purchase orders', 'Quotations, orders and invoices', 'Delivery tracking', 'Receivable follow-ups']),
      offer('Finance & reporting', 'Management numbers that match the books.', ['Double-entry accounting', 'GST and TDS calculations', 'Management dashboards', 'Role-based access'])
    ],
    faqs: [
      faq('Do we have to switch everything at once?', 'No. Most businesses start with one or two modules, then expand once the team is comfortable.'),
      faq('Can it be customised?', 'Yes. Our development team adapts workflows, fields and reports.')
    ]
  },
  {
    slug: 'crm', icon: 'funnel', name: 'CRM', mock: 'crm',
    short: 'Every lead tracked from first call to payment.',
    h1: 'Never lose a lead to a forgotten follow-up',
    intro: 'Capture enquiries from your website, ads and calls, assign them, follow up on schedule and see exactly where revenue is stuck.',
    highlights: ['Visual sales pipeline', 'Follow-up reminders', 'Source-wise conversion reporting'],
    offerings: [
      offer('Capture', 'All enquiries in one inbox.', ['Website and landing page forms', 'Ad lead imports', 'Manual and bulk entry', 'Duplicate detection']),
      offer('Convert', 'A process your sales team can follow.', ['Pipeline stages', 'Tasks and reminders', 'Quotation history', 'WhatsApp and email logging']),
      offer('Understand', 'Spend where deals actually come from.', ['Funnel conversion', 'Source performance', 'Team activity', 'Revenue forecast'])
    ],
    faqs: [
      faq('Can our marketing leads flow in automatically?', 'Yes. We connect your website and ad lead forms during set-up.'),
      faq('Does it work on mobile?', 'Yes. The team can update leads from their phones.')
    ]
  }
];

/* ----------------------------------------------------------------- Pillars */
export const PILLARS = [
  {
    key: 'software', dir: 'services', icon: 'code', name: 'Software Development', menu: 'Build',
    tagline: 'Custom software, web, mobile, cloud and automation',
    summary: 'We design and build the systems that run your business, then keep them running.',
    image: 'roadmap', items: software
  },
  {
    key: 'marketing', dir: 'marketing', icon: 'target', name: 'Digital Marketing', menu: 'Grow',
    tagline: 'SEO, paid media, social and brand',
    summary: 'We bring buyers to your door and measure what each channel returns.',
    image: 'marketing', items: marketing
  },
  {
    key: 'accounting', dir: 'business', icon: 'chart', name: 'Accounting & Compliance', menu: 'Govern',
    tagline: 'Registration, tax, books, audit and advisory',
    summary: 'Our accounting practice keeps your books clean, filings on time and banks confident.',
    image: 'finance-desk', items: accounting
  },
  {
    key: 'products', dir: 'products', icon: 'layers', name: 'Software Products', menu: 'Operate',
    tagline: 'Payroll, ERP and CRM',
    summary: 'Ready platforms for payroll, operations and sales, configured to your process.',
    image: 'apps', items: products
  }
];

export const itemHref = (pillar, item) => `/${pillar.dir}/${item.slug}.html`;
export const pillarHref = (pillar) => `/${pillar.dir}/`;
