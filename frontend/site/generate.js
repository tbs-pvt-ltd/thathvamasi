/**
 * Static page generator. vite.config.js runs this before dev and build, so every
 * page shares one header, footer and set of components.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPANY } from './data/company.js';
import { PILLARS, itemHref, pillarHref } from './data/catalog.js';
import { INDUSTRIES, INSIGHTS } from './data/content.js';
import { LOCATIONS } from './data/locations.js';
import { COIMBATORE_SERVICES } from './data/coimbatore.js';
import { GRANULAR_SERVICES } from './data/granular_services.js';
import { REFERENCE_PAGES } from './data/reference_pages.js';
import { TN_CITY_HUBS, TN_MATRIX_PAGES } from './data/tn_matrix.js';
import { ITEM_SEO } from './data/seo_enrich.js';
import { KEYWORDS_BY_SERVICE } from './data/keywords_matrix.js';
import { CAREER_ROLES } from './data/careers.js';
import { layout } from './templates/layout.js';
import * as pages from './templates/pages.js';
import { privacyPage, termsPage } from './templates/legal.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const brand = (t) => {
  const full = `${t} | ${COMPANY.name}`;
  return full.length <= 65 ? full : `${t} | Thathvamasi`;
};

const ITEM_META_DESC = {
  'custom-software': 'Custom web portals, workflow engines, APIs, and legacy modernisation built around your business processes with full source code handover.',
  'web-development': 'Fast, mobile-first corporate websites, landing pages, and e-commerce stores engineered for search visibility, speed, and lead capture.',
  'ai-automation': 'Automate repetitive invoice entry, follow-ups, reporting, and document workflows with human-in-the-loop approvals and private data controls.',
  seo: 'Technical, content, and local SEO in Coimbatore to improve search visibility, fix crawl issues, and generate qualified buyer enquiries.'
};

const CAREER_META = {
  'software-development-engineer': {
    title: 'Software Development Engineer | Careers | Thathvamasi',
    description: 'Campus hiring in Coimbatore for Junior Full-Stack Developers (2nd & 3rd year CS). Ship real features in React.js, FastAPI, PostgreSQL & Docker.'
  },
  'sales-marketing-executive': {
    title: 'Sales & Marketing Executive | Careers | Thathvamasi',
    description: 'Hiring 6 Sales & Marketing Executives in Coimbatore (2 yrs exp). On-site B2B field sales, ₹20k–₹25k/month + TA + incentives. Apply online.'
  },
  'hr-consultancy-executive': {
    title: 'HR Consultancy Executive | Careers | Thathvamasi',
    description: 'Hiring HR Recruiter & Consultancy Executive in Gandipuram, Coimbatore (0–2 yrs exp). Manage sourcing, screening, interviews & client mandates.'
  }
};

function routes() {
  const list = [
    {
      path: '/index.html', title: 'Thathvamasi | Software, Marketing, Accounting & Products',
      description: 'Business transformation partner in Coimbatore: custom software, digital marketing, accounting and compliance, plus Payroll, ERP and CRM products.',
      keywords: 'Thathvamasi Business Solutions, software development company Coimbatore, digital marketing agency Coimbatore, GST tax consultant Coimbatore, company registration Tamil Nadu, Payroll ERP CRM software India',
      image: '/images/stock/studio.webp',
      extraSchema: [{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${COMPANY.url}/#website`,
        name: COMPANY.name,
        url: COMPANY.url,
        publisher: { '@id': `${COMPANY.url}/#organization` }
      }, {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          { '@type': 'Question', name: 'What services does Thathvamasi Business Solutions provide?', acceptedAnswer: { '@type': 'Answer', text: 'We combine custom software, websites, mobile apps, Cloud/DevOps, and AI automation; digital marketing (SEO, Google/Meta ads, social media, branding); accounting, GST, TDS, MCA/ROC, EPF/ESI, trademark, and Virtual CFO advisory; plus Payroll, ERP, and CRM software products.' } },
          { '@type': 'Question', name: 'Do you work with businesses outside Coimbatore?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. While our headquarters is in Gandipuram, Coimbatore, we serve startups, MSMEs, and enterprises across Chennai, Tiruppur, Erode, Salem, Madurai, Hosur, Trichy, Bengaluru, Hyderabad, Mumbai, and Delhi NCR.' } },
          { '@type': 'Question', name: 'Can we start with one service like GST filing, company registration, or SEO?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Most clients start with one urgent need—such as Private Limited/LLP registration, monthly GST returns, ERP setup, or SEO—and expand into connected practices over time.' } },
          { '@type': 'Question', name: 'How quickly can we get a proposal or product demo?', acceptedAnswer: { '@type': 'Answer', text: 'Send an enquiry or call +91 70101 43762. We discuss your requirement and share a clear written scope, timeline, and pricing before work begins.' } }
        ]
      }],
      body: pages.home()
    },
    {
      path: '/about.html', active: 'about', title: brand('About Us'),
      description: 'One business solution provider for technology, marketing, finance and products.',
      breadcrumbs: [['Home', '/'], ['About', '']],
      image: '/images/stock/studio.webp',
      body: pages.aboutPage()
    },
    {
      path: '/careers.html', active: 'careers', title: brand('Careers'),
      description: 'Join Thathvamasi Business Solutions in Coimbatore: full-time openings across Software Engineering, Sales & Marketing, and HR Consultancy.',
      breadcrumbs: [['Home', '/'], ['Careers', '']],
      image: '/images/stock/studio.webp',
      body: pages.careersPage()
    },
    {
      path: '/contact.html', active: 'contact', title: brand('Contact'),
      description: `Contact Thathvamasi Business Solutions in Gandipuram, Coimbatore (${COMPANY.phone}) for software, marketing, accounting, or product demos.`,
      breadcrumbs: [['Home', '/'], ['Contact', '']],
      body: pages.contactPage()
    },
    {
      path: '/insights.html', active: 'insights', title: brand('Insights'),
      description: 'Practical guides from Thathvamasi on business digitisation, monthly MIS reporting, enquiry-led marketing, and operational growth.',
      breadcrumbs: [['Home', '/'], ['Insights', '']],
      body: pages.insightsPage()
    },
    {
      path: '/industries/index.html', active: 'industries', title: brand('Industries'),
      description: 'Explore how Thathvamasi tailors software, digital marketing, and accounting compliance across 12 manufacturing, tech, and service industries.',
      breadcrumbs: [['Home', '/'], ['Industries', '']],
      image: '/images/stock/hero.webp',
      body: pages.industriesPage()
    },
    {
      path: '/locations/index.html', active: 'locations', title: brand('Locations'), sitemapGroup: 'locations',
      description: 'Thathvamasi serves businesses across Coimbatore, Chennai, Tiruppur, Erode, Salem, Madurai, Hosur, Trichy, Bengaluru, Hyderabad, Mumbai, and Delhi NCR.',
      keywords: 'Thathvamasi locations, business consulting Tamil Nadu, Coimbatore Chennai Tiruppur Bengaluru Mumbai Delhi NCR',
      breadcrumbs: [['Home', '/'], ['Locations', '']],
      image: '/images/stock/studio.webp',
      body: pages.locationsPage()
    },
    {
      path: '/coimbatore/index.html', active: 'locations', title: 'Business Services in Coimbatore | Thathvamasi', sitemapGroup: 'coimbatore',
      description: 'Explore Thathvamasi Coimbatore services: company registration, GST filing & amendments, internal audits, ROC, EPF/ESI, CMA loans, ERP & SEO.',
      keywords: 'Thathvamasi Coimbatore, business consultant Gandipuram Coimbatore, company registration Coimbatore, GST consultant Coimbatore, ERP SEO Coimbatore',
      breadcrumbs: [['Home', '/'], ['Coimbatore', '']],
      image: '/images/stock/studio.webp',
      body: pages.coimbatoreHubPage()
    },
    {
      path: '/services-guide/index.html', active: 'services', title: 'Specialised Services Directory | Thathvamasi', sitemapGroup: 'specialized',
      description: 'Explore 37 specialised services across company registration, GST amendments, internal auditing, ROC filings, software, ERP, Payroll, and SEO.',
      keywords: 'GST amendment Coimbatore, internal audit Tamil Nadu, DIR-12 INC-22 filing, Tally integration, Udyam MSME, FSSAI IEC registration',
      breadcrumbs: [['Home', '/'], ['Services Guide', '']],
      image: '/images/stock/studio.webp',
      body: pages.granularHubPage()
    },
    {
      path: '/reference/index.html', active: 'insights', title: 'NIC-2008, GST & ROC Reference | Thathvamasi', sitemapGroup: 'reference',
      description: 'Lookup 120 MCA NIC-2008 business codes, GST forms & HSN/SAC codes, ROC e-Forms, and Income Tax TDS/audit compliance guides.',
      keywords: 'NIC code list MCA Udyam, GST HSN SAC codes, GSTR-1 2B 3B 9, MCA ROC forms AOC-4 MGT-7 DIR-12, TDS section rates 194C 194J',
      breadcrumbs: [['Home', '/'], ['Reference', '']],
      image: '/images/stock/studio.webp',
      body: pages.referenceHubPage()
    },
    {
      path: '/tamil-nadu/index.html', active: 'locations', title: 'Tamil Nadu Services Directory | Thathvamasi', sitemapGroup: 'tamil-nadu',
      description: 'Browse 1,764 local service guides across 42 Coimbatore corridors, Tamil Nadu hubs, and major cities for GST, ROC, software, ERP, and SEO.',
      keywords: 'Tamil Nadu business services, Coimbatore Tiruppur Erode Salem GST registration, company registration Tamil Nadu cities',
      breadcrumbs: [['Home', '/'], ['Tamil Nadu', '']],
      image: '/images/stock/studio.webp',
      body: pages.tnHubPage()
    },
    {
      path: '/tools/pdf-to-excel.html', title: 'Bank Statement PDF to Excel Converter | Thathvamasi',
      description: 'Free bank statement PDF to Excel converter outputting a single clean Bank Details worksheet (Date, Details, Debit, Credit, Balance) with automatic balance reconciliation.',
      keywords: 'bank statement PDF to Excel, PDF to xlsx converter India, bank statement Excel reconciliation, free accounting tool Coimbatore',
      breadcrumbs: [['Home', '/'], ['Tools', ''], ['PDF to Excel', '']],
      image: '/images/stock/finance-desk.webp',
      extraSchema: [{
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Bank Statement PDF to Excel Converter',
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web',
        url: `${COMPANY.url}/tools/pdf-to-excel.html`,
        description: 'Convert bank statement PDFs into a clean single-worksheet Excel file (Bank Details) with live running-balance reconciliation.',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        provider: { '@id': `${COMPANY.url}/#organization` }
      }],
      body: pages.pdfToExcelPage()
    },
    {
      path: '/privacy-policy.html', title: brand('Privacy Policy'),
      description: 'Read how Thathvamasi Business Solutions collects, uses, secures, and protects personal and business information shared through our website.',
      breadcrumbs: [['Home', '/'], ['Privacy Policy', '']],
      body: privacyPage()
    },
    {
      path: '/terms-conditions.html', title: brand('Terms of Service'),
      description: 'Review the terms of service, scope of engagement, billing, refunds, and cancellation policies of Thathvamasi Business Solutions Private Limited.',
      breadcrumbs: [['Home', '/'], ['Terms of Service', '']],
      body: termsPage()
    },
    {
      path: '/404.html', title: brand('Page not found'),
      description: 'The requested page could not be found. Browse Thathvamasi services, products, industries, or contact our team in Coimbatore.',
      noindex: true, body: pages.notFoundPage()
    }
  ];

  for (const p of PILLARS) {
    const pUrl = `${COMPANY.url}${pillarHref(p)}`;
    const pDesc = p.key === 'marketing'
      ? 'Digital marketing services in Coimbatore: SEO, performance marketing, social media, and branding measured against enquiries and revenue.'
      : p.summary;
    list.push({
      path: `${pillarHref(p)}index.html`, active: p.key, title: brand(p.name), description: pDesc,
      image: `/images/stock/pillar-${p.key}.webp`,
      breadcrumbs: [['Home', '/'], [p.name, '']],
      extraSchema: [{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: p.name,
        description: pDesc,
        url: pUrl
      }],
      body: pages.pillarPage(p)
    });
    for (const i of p.items) {
      const iPath = itemHref(p, i);
      const iUrl = `${COMPANY.url}${iPath}`;
      const iDesc = ITEM_META_DESC[i.slug] || i.intro;
      const itemSchema = p.key === 'products'
        ? {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: `Thathvamasi ${i.name}`,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            description: iDesc,
            url: iUrl,
            featureList: i.highlights.join(', '),
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              availability: 'https://schema.org/InStock',
              url: iUrl
            },
            provider: { '@id': `${COMPANY.url}/#organization` }
          }
        : {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: i.name,
            serviceType: p.name,
            description: iDesc,
            url: iUrl,
            provider: { '@id': `${COMPANY.url}/#organization` },
            areaServed: 'India'
          };
      const faqList = [...i.faqs, { q: 'How do we get started?', a: 'Send an enquiry or call us. We learn about your business, then share a written scope, timeline and price before any work begins.' }];
      const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqList.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      };
      const kwPack = KEYWORDS_BY_SERVICE[i.slug];
      const curatedKeywords = kwPack
        ? [...kwPack.core.slice(0, 6), ...kwPack.actionsAndFilings.slice(0, 4), ...kwPack.coimbatoreAndTamilNadu.slice(0, 4)].join(', ')
        : (ITEM_SEO[i.slug]?.keywords || `${i.name}, ${p.name}, Coimbatore, Tamil Nadu, India`);
      list.push({
        path: iPath, active: p.key, title: brand(i.name), description: iDesc, sitemapGroup: 'services',
        keywords: curatedKeywords,
        image: `/images/stock/item-${i.slug}.webp`,
        breadcrumbs: [['Home', '/'], [p.name, pillarHref(p)], [i.name, '']],
        extraSchema: [itemSchema, faqSchema],
        body: pages.itemPage(p, i)
      });
    }
  }
  for (const i of INDUSTRIES) {
    list.push({
      path: `/industries/${i.slug}.html`, active: 'industries', title: brand(i.name), sitemapGroup: 'industries',
      description: `${i.summary} Tailored software, digital marketing, and accounting for ${i.name} teams.`,
      keywords: `${i.name} software Coimbatore, ${i.name} ERP CRM, ${i.name} accounting GST compliance India, ${i.name} digital marketing Tamil Nadu`,
      image: `/images/stock/ind-${i.slug}.webp`,
      breadcrumbs: [['Home', '/'], ['Industries', '/industries/'], [i.name, '']],
      body: pages.industryPage(i)
    });
  }
  for (const l of LOCATIONS) {
    const lPath = `/locations/${l.slug}.html`;
    list.push({
      path: lPath, active: 'locations', title: l.title, description: l.metaDescription,
      keywords: l.keywords, sitemapGroup: 'locations',
      image: '/images/stock/studio.webp',
      breadcrumbs: [['Home', '/'], ['Locations', '/locations/'], [l.city, '']],
      extraSchema: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: `Business Solutions in ${l.city}`,
          description: l.metaDescription,
          areaServed: l.city,
          provider: { '@id': `${COMPANY.url}/#organization` },
          url: `${COMPANY.url}${lPath}`
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: l.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a }
          }))
        }
      ],
      body: pages.locationPage(l)
    });
  }
  for (const cs of COIMBATORE_SERVICES) {
    const cPath = `/coimbatore/${cs.slug}.html`;
    list.push({
      path: cPath, active: 'locations', title: cs.title, description: cs.metaDescription,
      keywords: cs.keywords, sitemapGroup: 'coimbatore',
      image: '/images/stock/studio.webp',
      breadcrumbs: [['Home', '/'], ['Coimbatore', '/coimbatore/'], [cs.serviceName, '']],
      extraSchema: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: cs.serviceName,
          description: cs.metaDescription,
          areaServed: 'Coimbatore, Tamil Nadu',
          provider: { '@id': `${COMPANY.url}/#organization` },
          url: `${COMPANY.url}${cPath}`
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: cs.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a }
          }))
        }
      ],
      body: pages.coimbatoreServicePage(cs)
    });
  }
  for (const gs of GRANULAR_SERVICES) {
    const gPath = `/services-guide/${gs.slug}.html`;
    list.push({
      path: gPath, active: gs.pillar, title: gs.title, description: gs.desc,
      keywords: gs.keywords, sitemapGroup: 'specialized',
      image: '/images/stock/studio.webp',
      breadcrumbs: [['Home', '/'], [gs.parentName, gs.parentHref], [gs.name, '']],
      extraSchema: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: gs.name,
          description: gs.desc,
          areaServed: ['Coimbatore', 'Tamil Nadu', 'India'],
          provider: { '@id': `${COMPANY.url}/#organization` },
          url: `${COMPANY.url}${gPath}`
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [...gs.faqs, { q: 'Can our Coimbatore team handle this remotely across Tamil Nadu?', a: 'Yes. We coordinate document collection, digital filings, and review calls seamlessly across Coimbatore and all Tamil Nadu districts.' }].map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a }
          }))
        }
      ],
      body: pages.granularServicePage(gs)
    });
  }
  for (const r of REFERENCE_PAGES) {
    const rPath = `/reference/${r.slug}.html`;
    list.push({
      path: rPath, active: 'insights', title: r.title, description: r.metaDescription,
      keywords: r.keywords, sitemapGroup: 'reference',
      image: '/images/stock/studio.webp',
      breadcrumbs: [['Home', '/'], ['Reference', '/reference/'], [r.code, '']],
      extraSchema: [{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: r.h1,
        description: r.metaDescription,
        image: `${COMPANY.url}/images/stock/studio.webp`,
        datePublished: '2026-12-17',
        dateModified: '2026-12-17',
        articleSection: r.group,
        author: { '@id': `${COMPANY.url}/#organization` },
        publisher: { '@id': `${COMPANY.url}/#organization` },
        mainEntityOfPage: `${COMPANY.url}${rPath}`
      }],
      body: pages.referenceDetailPage(r)
    });
  }
  for (const hub of TN_CITY_HUBS) {
    const hPath = `/tamil-nadu/${hub.citySlug}/index.html`;
    list.push({
      path: hPath, active: 'locations', title: hub.title, description: hub.metaDescription,
      keywords: `${hub.cityName} business services, company registration ${hub.cityName}, GST filing ${hub.cityName}, ERP SEO ${hub.cityName}`,
      sitemapGroup: 'tamil-nadu',
      image: '/images/stock/studio.webp',
      breadcrumbs: [['Home', '/'], ['Tamil Nadu', '/tamil-nadu/'], [hub.cityName, '']],
      body: pages.tnCityHubPage(hub)
    });
  }
  for (const tm of TN_MATRIX_PAGES) {
    const tPath = `/tamil-nadu/${tm.slug}.html`;
    const tmFaqs = [
      { q: `How does Thathvamasi deliver ${tm.serviceName} in ${tm.cityName}?`, a: `Our Gandipuram, Coimbatore team coordinates onboarding, document checks, filings, or software delivery for ${tm.cityName} clients with dedicated phone, WhatsApp, and scheduled review calls.` },
      { q: `Can ${tm.industries.split(',')[0]} units in ${tm.cityName} bundle multiple services?`, a: `Yes. Many ${tm.cityName} clients combine GST, TDS, accounting, ROC compliance, and ERP/Payroll software under one monthly retainer.` }
    ];
    list.push({
      path: tPath, active: 'locations', title: tm.title, description: tm.metaDescription,
      keywords: tm.keywords, sitemapGroup: 'tamil-nadu',
      image: '/images/stock/studio.webp',
      breadcrumbs: [['Home', '/'], ['Tamil Nadu', '/tamil-nadu/'], [tm.cityName, `/tamil-nadu/${tm.citySlug}/`], [tm.serviceName, '']],
      extraSchema: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: tm.h1,
          description: tm.metaDescription,
          areaServed: tm.cityName,
          provider: { '@id': `${COMPANY.url}/#organization` },
          url: `${COMPANY.url}${tPath}`
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: tmFaqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a }
          }))
        }
      ],
      body: pages.tnMatrixPage(tm)
    });
  }
  for (const a of INSIGHTS) {
    const aPath = `/insights/${a.slug}.html`;
    const aDesc = a.metaDescription || a.excerpt;
    const articleSchemas = [{
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: a.title,
      description: aDesc,
      image: `${COMPANY.url}/images/stock/${a.image}.webp`,
      articleSection: a.category,
      datePublished: a.date || '2026-12-17',
      dateModified: a.date || '2026-12-17',
      author: {
        '@type': 'Organization',
        name: 'Thathvamasi Advisory & Engineering Team',
        url: `${COMPANY.url}/about.html`
      },
      publisher: { '@id': `${COMPANY.url}/#organization` },
      mainEntityOfPage: `${COMPANY.url}${aPath}`
    }];
    if (a.faqs?.length) {
      articleSchemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: a.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      });
    }
    list.push({
      path: aPath, active: 'insights', title: brand(a.title), description: aDesc, sitemapGroup: 'insights',
      keywords: `${a.title}, ${a.category} guide India, Coimbatore business compliance, Thathvamasi insights`,
      lastmod: a.date || '2026-12-17',
      image: `/images/stock/${a.image}.webp`,
      breadcrumbs: [['Home', '/'], ['Insights', '/insights.html'], [a.title, '']],
      extraSchema: articleSchemas,
      body: pages.articlePage(a)
    });
  }
  for (const r of CAREER_ROLES) {
    const cPath = `/careers/${r.slug}.html`;
    const cm = CAREER_META[r.slug] || {};
    const cDesc = cm.description || r.summary;
    list.push({
      path: cPath, active: 'careers', title: cm.title || brand(r.title), description: cDesc, sitemapGroup: 'careers',
      image: '/images/stock/studio.webp',
      breadcrumbs: [['Home', '/'], ['Careers', '/careers.html'], [r.title, '']],
      extraSchema: [{
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: r.title,
        description: `${r.summary} ${r.overview}`,
        datePosted: '2026-12-12',
        validThrough: '2027-03-31',
        employmentType: 'FULL_TIME',
        ...(r.slug === 'sales-marketing-executive' ? {
          baseSalary: {
            '@type': 'MonetaryAmount',
            currency: 'INR',
            value: { '@type': 'QuantitativeValue', minValue: 20000, maxValue: 25000, unitText: 'MONTH' }
          }
        } : {}),
        hiringOrganization: {
          '@type': 'Organization',
          name: COMPANY.legalName,
          sameAs: COMPANY.url,
          logo: `${COMPANY.url}/images/web/mark.webp`
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Coimbatore',
            addressRegion: 'Tamil Nadu',
            postalCode: '641012',
            addressCountry: 'IN'
          }
        },
        url: `${COMPANY.url}${cPath}`
      }],
      body: pages.careerDetailPage(r)
    });
  }
  return list;
}

/** Writes all pages plus categorized sitemaps (index + sub-sitemaps) and returns Vite's input map. */
export function generate() {
  const inputs = {};
  const groups = new Map([
    ['main', []],
    ['coimbatore', []],
    ['tamil-nadu', []],
    ['services', []],
    ['specialized', []],
    ['industries', []],
    ['locations', []],
    ['insights', []],
    ['reference', []],
    ['careers', []]
  ]);
  const defaultMod = '2026-12-17';
  for (const staleDir of ['tamil-nadu', 'coimbatore', 'services-guide', 'reference', 'tools']) {
    rmSync(resolve(root, staleDir), { recursive: true, force: true });
  }
  for (const route of routes()) {
    const file = resolve(root, `.${route.path}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, layout(route));
    inputs[route.path.slice(1).replace(/\.html$/, '').replace(/\//g, '-')] = file;
    if (!route.noindex) {
      const grp = route.sitemapGroup || 'main';
      if (!groups.has(grp)) groups.set(grp, []);
      groups.get(grp).push({
        loc: `${COMPANY.url}${route.path.replace(/index\.html$/, '')}`,
        lastmod: route.lastmod || defaultMod
      });
    }
  }
  const sitemapsDir = resolve(root, 'public/sitemaps');
  rmSync(sitemapsDir, { recursive: true, force: true });
  mkdirSync(sitemapsDir, { recursive: true });
  const indexEntries = [];
  const CHUNK_SIZE = 600;
  for (const [name, entries] of groups.entries()) {
    if (!entries.length) continue;
    const chunks = entries.length > CHUNK_SIZE
      ? Array.from({ length: Math.ceil(entries.length / CHUNK_SIZE) }, (_, idx) => [
          `${name}-${idx + 1}.xml`,
          entries.slice(idx * CHUNK_SIZE, (idx + 1) * CHUNK_SIZE)
        ])
      : [[`${name}.xml`, entries]];
    for (const [fname, slice] of chunks) {
      writeFileSync(resolve(sitemapsDir, fname), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${slice.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
      const latest = slice.reduce((max, u) => (u.lastmod > max ? u.lastmod : max), defaultMod);
      indexEntries.push({ loc: `${COMPANY.url}/sitemaps/${fname}`, lastmod: latest });
    }
  }
  writeFileSync(resolve(root, 'public/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexEntries.map((s) => `  <sitemap><loc>${s.loc}</loc><lastmod>${s.lastmod}</lastmod></sitemap>`).join('\n')}
</sitemapindex>
`);
  return inputs;
}
