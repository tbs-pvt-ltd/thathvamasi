/** Industries and insight articles. */

const ind = (slug, icon, name, summary, challenges, build, grow, govern) =>
  ({ slug, icon, name, summary, challenges, build, grow, govern });

export const INDUSTRIES = [
  ind('auto-ev', 'bolt', 'Automotive & EV', 'Component makers and EV ventures managing tight schedules and traceability.',
    ['Batch traceability across suppliers', 'Schedule changes from OEM customers', 'Working capital locked in stock'],
    'Production planning, traceability and supplier portals', 'Capability websites and B2B lead generation for OEM buyers', 'Costing, GST on job work and CMA data for capacity expansion'),
  ind('it-gcc', 'code', 'IT & Technology', 'Software firms, startups and capability centres scaling fast.',
    ['Manual billing and project tracking', 'Investor-grade reporting', 'Multi-state payroll rules'],
    'Internal platforms, DevOps and product engineering support', 'Product positioning, content and demand generation', 'Entity set-up, virtual CFO and payroll compliance'),
  ind('engineering-foundry', 'cog', 'Engineering & Foundry', 'Foundries, machine shops and pump makers.',
    ['Job costing kept in registers', 'Rejection and rework visibility', 'Delayed receivables'],
    'ERP for job work, quality logs and dispatch', 'Export-ready catalogues and search visibility', 'Cost accounting, MSME payment disclosures and bank limits'),
  ind('textiles-apparel', 'layers', 'Textiles & Apparel', 'Spinning, knitting, garmenting and export houses.',
    ['Order-to-shipment tracking', 'Yarn and fabric stock accuracy', 'Seasonal cash-flow swings'],
    'Order, stock and production tracking', 'Buyer-facing brand, lookbooks and e-commerce', 'GST refunds support, books and working capital advisory'),
  ind('bfsi-fintech', 'bank', 'Finance & Fintech', 'Lenders, advisors and fintech products.',
    ['Customer onboarding friction', 'Audit trails and access control', 'Trust in a crowded market'],
    'Secure portals, workflow engines and integrations', 'Compliant content and performance campaigns', 'Internal audit, controls review and statutory filings'),
  ind('pharma-healthcare', 'plus', 'Pharma & Healthcare', 'Hospitals, clinics, labs and pharma distributors.',
    ['Appointment and billing queues', 'Expiry and batch control', 'Local discoverability'],
    'Booking apps, patient portals and inventory control', 'Local SEO and reputation management', 'Accounting, statutory compliance and licensing support'),
  ind('fmcg-retail', 'cart', 'FMCG & Retail', 'Brands, distributors and multi-store retailers.',
    ['Stock-outs and dead stock', 'Field sales visibility', 'Marketplace competition'],
    'POS, distributor apps and ERP', 'E-commerce, social and performance marketing', 'GST reconciliation, margins MIS and trademark protection'),
  ind('renewable-energy', 'sun', 'Renewable Energy', 'Solar and wind installers, EPC and O&M firms.',
    ['Project cost tracking', 'Site reporting from the field', 'Financing for projects'],
    'Project dashboards and field service apps', 'Lead generation for rooftop and industrial buyers', 'Project reports, loan advisory and tax compliance'),
  ind('infra-construction', 'building', 'Infrastructure & Construction', 'Builders, contractors and civil firms.',
    ['Material leakage across sites', 'Contractor billing and TDS', 'Milestone-based cash flow'],
    'Site, material and billing management', 'Project showcases and buyer campaigns', 'TDS, GST on works contracts and audit readiness'),
  ind('logistics-supply-chain', 'truck', 'Logistics & Supply Chain', 'Transporters, warehouses and 3PL operators.',
    ['Trip profitability is guesswork', 'Proof of delivery delays billing', 'Fleet compliance dates'],
    'Trip, warehouse and e-POD systems', 'B2B websites and account-based outreach', 'Accounting, e-way bill processes and TDS'),
  ind('electronics-ems', 'chip', 'Electronics & EMS', 'Electronics manufacturing and assembly services.',
    ['Component shortages and BOM changes', 'Serial-level traceability', 'Scheme documentation'],
    'BOM-driven ERP and traceability', 'Technical content and trade-show campaigns', 'Registration, incentive documentation and financial modelling'),
  ind('chemicals-materials', 'flask', 'Chemicals & Materials', 'Process manufacturers and specialty material suppliers.',
    ['Batch records and quality documents', 'Price volatility in inputs', 'Licence renewals'],
    'Batch ERP, quality records and document control', 'Search visibility for specification buyers', 'Cost MIS, licensing and audit coordination')
];

export const INSIGHTS = [
  {
    slug: 'digitise-before-you-scale', category: 'Transformation', image: 'roadmap', read: '4 min read',
    title: 'Digitise the process before you scale it',
    excerpt: 'Growth multiplies whatever you already have, including the manual workarounds. Here is the order we suggest.',
    body: [
      'Adding customers to a manual process adds errors at the same rate as revenue. Before spending on growth, trace one order from enquiry to payment and note every place someone re-types information.',
      'Fix the record first: one customer list, one item list, one invoice sequence. Only then automate the hand-offs between teams.',
      'Marketing spend comes last in this sequence, because a business that can fulfil and bill cleanly gets far more from each new lead.'
    ]
  },
  {
    slug: 'monthly-mis-that-gets-read', category: 'Finance', image: 'cfo', read: '3 min read',
    title: 'A monthly MIS that owners actually read',
    excerpt: 'Five numbers on one page beat forty pages nobody opens.',
    body: [
      'Start with cash on hand, receivables older than 60 days, gross margin, fixed monthly cost and the order book. Each should be comparable with last month.',
      'Close the books on a fixed date. A slightly rough number on the 7th is more useful than a perfect one on the 28th.',
      'Attach one decision to the report each month. If a number never changes a decision, remove it.'
    ]
  },
  {
    slug: 'measure-marketing-by-enquiries', category: 'Marketing', image: 'marketing', read: '3 min read',
    title: 'Measure marketing by enquiries, not impressions',
    excerpt: 'Set up tracking before the first rupee of ad spend, and judge channels on the leads they bring.',
    body: [
      'Decide what counts as a lead: a form, a call or a WhatsApp message. Track all three, with the source attached.',
      'Feed sales outcomes back to campaigns. A cheap lead that never buys is expensive.',
      'Review weekly, but change budgets on enough data to mean something.'
    ]
  }
];
