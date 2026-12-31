// Every form on the site, as data. build.mjs puts them where a page says {{form:id}}.
const first = (label = 'Patient first name') => ['firstName', label, 'text', { req: 1, auto: 'given-name', max: 80 }];
const last = (label = 'Patient last name') => ['lastName', label, 'text', { req: 1, auto: 'family-name', max: 80 }];
const dob = ['dob', 'Date of birth (DOB)', 'date', { req: 1, auto: 'bday', rule: 'past' }];
const phone = (label = 'Phone number') => ['phone', label, 'tel', { req: 1, auto: 'tel', max: 30 }];
const states = c => ['state', 'State', 'select', { req: 1, options: c.ncDelivery ? ['Virginia', 'North Carolina'] : ['Virginia'], hint: c.ncDelivery ? '' : 'We do not deliver to North Carolina addresses at this time.' }];

export const forms = c => ({
  upload: { kind: 'patient', title: 'Drop your prescription here', send: 'Send my prescription photo',
    done: 'We received your prescription photo. Our pharmacy team will call you with an update. Please keep your original paper prescription.',
    rows: [first(), last(), dob, phone(),
      ['photos', 'Prescription photo upload', 'photos', { req: 1, hint: 'Lay the paper prescription flat, in good light, with all four corners showing. Up to 10 photos. JPG, PNG or PDF, 10 MB each.' }],
      ['delivery', 'Type of pickup / delivery', 'radio', { req: 1, options: ['Pickup at pharmacy', 'Same-day delivery', 'Standard delivery (1-2 days)'], hint: 'This is a request. We confirm it when we call.' }],
      ['street', 'Delivery address', 'text', { req: 1, auto: 'street-address', max: 160, home: 1 }], ['unit', 'Apartment or unit', 'text', { auto: 'address-line2', max: 40, home: 1 }],
      ['city', 'City', 'text', { req: 1, auto: 'address-level2', max: 80, home: 1 }], [...states(c).slice(0, 3), { ...states(c)[3], home: 1 }], ['zip', 'ZIP code', 'text', { req: 1, auto: 'postal-code', max: 10, home: 1, rule: 'zip', mode: 'numeric' }],
      ['authority', 'Your confirmation', 'check', { req: 1, text: 'I am the patient or am allowed to send this for them. I understand that this request does not by itself authorize dispensing.' }]] },
  transfer: { kind: 'patient', title: 'Transfer your prescription', send: 'Send my transfer request',
    done: 'Your transfer request has been received. Our pharmacy team will call you shortly with an update.',
    rows: [first(), last(), dob, phone(),
      ['pharmacyName', 'Current pharmacy name', 'text', { req: 1, max: 120 }], ['pharmacyPhone', 'Current pharmacy phone number', 'tel', { req: 1, max: 30 }],
      ['medication', 'Prescriptions to be transferred', 'list', { req: 1, max: 160, hint: 'Medication name, and strength if you know it.' }],
      ['timing', 'Transfer timing', 'radio', { req: 1, options: ['ASAP', '1-2 days', 'Next refill'] }],
      ['authority', 'Your permission', 'check', { req: 1, text: 'I authorize Jones LTC Pharmacy to contact my current pharmacy about this transfer.' }]] },
  ask: { kind: 'patient', title: 'Ask a pharmacist', send: 'Send my question',
    done: 'Thank you for your question. A pharmacist will call you back; response times may vary. This is not for urgent medical concerns. For a medical emergency, call 911.',
    rows: [first(), last(), dob, phone(), ['medication', 'Medication name', 'text', { req: 1, max: 160 }], ['question', 'Question for the pharmacist', 'area', { req: 1, max: 3000 }]] },
  vaccine: { kind: 'patient', title: 'Patient request', send: 'Request my vaccination',
    done: 'We received your vaccination request. Our team will call to confirm availability, eligibility, location and appointment time.',
    rows: [first(), last(), dob, phone(), ['vaccine', 'Vaccine name', 'text', { req: 1, max: 120, hint: 'Not sure? Write “not sure” and we will help.' }],
      ['date', 'Preferred appointment date', 'date', { req: 1, rule: 'future' }], ['time', 'Preferred appointment time', 'time', { req: 1 }],
      ['place', 'At home or at pharmacy', 'radio', { req: 1, options: ['At pharmacy', 'At home'], hint: 'At-home vaccination is offered only where it is authorized and available. We confirm the address by phone.' }]] },
  clinic: { kind: 'patient', title: 'Caregiver / provider request', send: 'Request a vaccination clinic',
    done: 'We received your clinic request. Our team will call to confirm availability and details.',
    rows: [['name', 'Caregiver or provider name', 'text', { req: 1, auto: 'name', max: 160 }], ['facility', 'Facility name', 'text', { req: 1, auto: 'organization', max: 160 }],
      phone('Contact number'), ['email', 'Email', 'email', { req: 1, auto: 'email', max: 160 }],
      ['date', 'Preferred clinic date', 'date', { req: 1, rule: 'future' }], ['time', 'Preferred clinic time', 'time', { req: 1 }]] },
  inquiry: { kind: 'business', title: 'Partner with us', send: 'Send partnership inquiry',
    done: 'Thank you for your interest in Jones LTC Pharmacy. Our team will contact you as soon as possible.',
    rows: [first('Contact first name'), last('Contact last name'), ['facility', 'Facility / practice name', 'text', { req: 1, auto: 'organization', max: 160 }],
      ['facilityType', 'Facility type', 'select', { req: 1, options: ['Group home', 'Sponsor home', 'Assisted living', 'Senior living', 'Nursing home', 'Rehab', 'Physician practice', 'Other'] }],
      phone('Business phone number'), ['email', 'Email address', 'email', { req: 1, auto: 'email', max: 160 }],
      ['message', 'Message about your partnership needs', 'area', { req: 1, max: 3000, hint: 'Business inquiries only. Do not include patient information, prescription details or clinical records.' }]] },
});

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const row = (form, [name, label, type, o]) => {
  const id = `${form}-${name}`, hint = o.hint ? `<p class="hint" id="${id}-h">${esc(o.hint)}</p>` : '', star = o.req ? ' *' : '';
  const attrs = `id="${id}" name="${name}"${o.req ? ' required' : ''}${o.auto ? ` autocomplete="${o.auto}"` : ' autocomplete="off"'}${o.max ? ` maxlength="${o.max}"` : ''}${o.rule ? ` data-rule="${o.rule}"` : ''}${o.mode ? ` inputmode="${o.mode}"` : ''}${o.hint ? ` aria-describedby="${id}-h"` : ''}`;
  const wrap = (head, cell, group = '') => `<div class="row" data-label="${esc(label)}"${o.home ? ' data-home hidden' : ''}${group}>${head}<div class="cell">${cell}${hint}</div></div>`;
  const lab = `<label for="${id}">${esc(label)}${star}</label>`, cap = `<span class="lab" id="${id}-l">${esc(label)}${star}</span>`;
  const group = ` role="group" aria-labelledby="${id}-l"`;
  if (type === 'area') return wrap(lab, `<textarea ${attrs} rows="5"></textarea>`);
  if (type === 'select') return wrap(lab, `<select ${attrs}><option value="">Choose one</option>${o.options.map(x => `<option>${esc(x)}</option>`).join('')}</select>`);
  if (type === 'radio') return wrap(cap, `<div class="opt">${o.options.map((x, i) => `<label><input type="radio" id="${id}${i || ''}" name="${name}" value="${esc(x)}" required${o.hint ? ` aria-describedby="${id}-h"` : ''}><span>${esc(x)}</span></label>`).join('')}</div>`, ` role="radiogroup" aria-labelledby="${id}-l"`);
  if (type === 'check') return wrap(cap, `<div class="opt"><label><input type="checkbox" id="${id}" name="${name}" value="yes" required><span>${esc(o.text)}</span></label></div>`, group);
  if (type === 'list') return wrap(cap, `<div class="meds" data-name="${name}"><input ${attrs} aria-label="Medication 1"></div><button type="button" class="more">Add another medication</button>`, group);
  if (type === 'photos') return wrap(cap, `<div class="pickers"><label class="filebtn cam"><input type="file" id="${id}-cam" accept="image/jpeg,image/png" capture="environment"><span>Take a photo</span></label><label class="filebtn"><input type="file" id="${id}" accept="image/jpeg,image/png,application/pdf" multiple aria-describedby="${id}-h"><span>Choose from this device</span></label></div><ul class="shots"></ul><p class="shotcount" role="status"></p>`, group + ' data-photos');
  return wrap(lab, `<input type="${type}" ${attrs}>`);
};
export const render = (id, f, c, tag = 'h3') => {
  const open = c.endpoints[f.kind];
  const off = open ? '' : f.kind === 'patient'
    ? `<p class="offline"><strong>This form is not open yet.</strong> You can try it with made-up details. Please do not enter real patient information. Nothing is sent or saved. For help now, call <a href="${c.phone.href}">${c.phone.text}</a>.</p>`
    : `<p class="offline"><strong>This form is not connected yet.</strong> You can try it, but nothing will be sent. To reach us now, call or email ${c.manager.name.split(',')[0]}.</p>`;
  return `<form id="${id}-form" class="sheet" data-form="${id}" data-kind="${f.kind}" data-done="${esc(f.done)}" method="post" novalidate aria-labelledby="${id}-title"><${tag} id="${id}-title">${esc(f.title)}</${tag}>${off}
<div class="errors" role="alert" tabindex="-1" hidden></div><p class="fine">Fields marked * are required.</p>
<div class="rows-t"><div class="row rowhead" aria-hidden="true"><span>Information required</span><span>Your details</span></div>
${f.rows.map(r => row(id, r)).join('\n')}</div>
<button class="btn" type="submit" disabled>${open ? esc(f.send) : 'Check my form (nothing is sent)'}</button><noscript><p>This form needs JavaScript. Please call ${c.phone.text}.</p></noscript><div class="result" role="status" tabindex="-1"></div></form>`;
};
