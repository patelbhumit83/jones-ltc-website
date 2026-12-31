// Facts that appear on every page. Change them here, then run: node build.mjs
export default {
  name: 'Jones LTC Pharmacy',
  address: '306-A Weaver Avenue, Emporia, VA 23847',
  phone: { text: '(434) 348-4987', href: 'tel:+14343484987' },
  fax: '(434) 348-4558',
  hours: { days: 'Monday-Friday', time: '9:00 AM-4:30 PM' },
  manager: { name: 'Gunjan Patel, PharmD.', role: 'Business Manager / Pharmacist', phone: { text: '(774) 578-9459', href: 'tel:+17745789459' }, email: 'gunjan.jonesltc@gmail.com' },
  // Full https address of each official page. Only filled-in ones are shown. Add others the same way.
  social: { Facebook: '', Instagram: '', LinkedIn: '' },
  // Turn on ONLY after the North Carolina nonresident pharmacy permit is verified active.
  // It changes the delivery wording on every page and lets the form accept NC addresses.
  ncDelivery: false,
  // Where forms are sent. Empty = the form checks entries, sends nothing and says so.
  // Set to an HTTPS address that accepts a multipart POST, validates again and faxes to the number above.
  // patient: turn on ONLY after the secure fax intake is tested and approved by the pharmacy (see server/README.md).
  endpoints: { patient: '', business: '' },
  // Shows the "draft preview" strip. Set to false for launch, after the placeholders are filled.
  draft: true,
};
