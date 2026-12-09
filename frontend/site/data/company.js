export const COMPANY = {
  name: 'Thathvamasi Business Solutions',
  legalName: 'Thathvamasi Business Solutions Private Limited',
  tagline: 'Business transformation, end to end',
  url: 'https://thathvamasi.com',
  phone: '+91 70101 43762',
  phoneHref: 'tel:+917010143762',
  whatsapp: '917010143762',
  emails: ['info@thathvamasi.com', 'audit@pssntc.com'],
  address: 'D.No. 145, 2nd Floor, 5th Street, Gandipuram, Coimbatore South, Coimbatore, Tamil Nadu 641012, India',
  addressShort: 'Gandipuram, Coimbatore, Tamil Nadu',
  hours: 'Monday to Saturday, 9:00 AM to 6:30 PM IST',
  year: 2026
};

export const wa = (text) => `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(text)}`;
