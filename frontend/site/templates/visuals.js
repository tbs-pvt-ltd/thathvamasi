/** Process and connection diagrams. */
import { icon } from './icons.js';

/** Numbered process diagram that stacks vertically on phones. */
export const flow = (steps) => `
  <ol class="flow">
    ${steps.map(([i, title, text], n) => `
    <li data-reveal>
      <span class="flow-ico">${icon(i, 24)}<b>${n + 1}</b></span>
      <h3>${title}</h3>
      <p>${text}</p>
    </li>`).join('')}
  </ol>`;

/** Hub-and-spoke picture of how every practice connects. */
export const ecosystem = () => {
  const node = ([i, title, text, href]) => `<a class="eco-node" href="${href}"><span>${icon(i, 20)}</span><p><b>${title}</b><small>${text}</small></p></a>`;
  const left = [
    ['search', 'Marketing', 'Brings enquiries in', '/marketing/'],
    ['funnel', 'CRM', 'Follows every lead', '/products/crm.html'],
    ['globe', 'Website & apps', 'Where customers act', '/services/web-development.html']
  ];
  const right = [
    ['layers', 'ERP', 'Orders, stock, delivery', '/products/erp.html'],
    ['chart', 'Accounting', 'Books and filings', '/business/'],
    ['wallet', 'Payroll', 'Pays your people', '/products/payroll.html']
  ];
  return `
  <div class="eco" data-reveal>
    <div class="eco-side">${left.map(node).join('')}</div>
    <div class="eco-hub"><img src="/images/web/mark.webp" alt="" width="64" height="72"><b>Your business</b><small>One connected record</small></div>
    <div class="eco-side">${right.map(node).join('')}</div>
  </div>`;
};
