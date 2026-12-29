// Facts that appear on every page. Change them here, then run: node build.mjs
export default {
  name: 'Jones LTC Pharmacy',
  address: '306-A Weaver Avenue, Emporia, VA 23847',
  phone: { text: '(434) 348-4987', href: 'tel:+14343484987' },
  fax: '(434) 348-4558',
  manager: { name: 'Gunjan Patel', role: 'Business Manager', phone: { text: '(774) 578-9459', href: 'tel:+17745789459' }, email: 'gunjan.jonesltc@gmail.com' },
  // Inquiries go to manager.email above, through the chosen host's form service.
  // Empty = the form checks entries but sends nothing and says so.
  // Set to an HTTPS address that accepts a JSON POST. The server must validate again.
  inquiryEndpoint: '',
  // Shows the "draft preview" strip. Set to false for launch, after the placeholders are filled.
  draft: true,
};
