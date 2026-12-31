# Form intake (not running yet)

The site is static, so nothing here is deployed. Only the photo limit is written: `photo-limit.mjs`, with tests (`node --test server/*.test.mjs`).

What the intake service must do before `endpoints.patient` is set in `src/site.config.mjs`:

1. Accept the form's HTTPS multipart POST. The `request` field says which form: `upload`, `transfer`, `ask`, `vaccine`, `clinic` or `inquiry`.
2. Validate every field and file again (JPG, PNG or PDF by content, 10 MB each), and scan files for malware.
3. For `upload`, call the photo limit with the number of images before accepting them. Answer 429 when it refuses.
4. Send a fax packet to the pharmacy at (434) 348-4558 through a fax vendor under a signed business associate agreement. Track delivery, retry, and alert staff on failure.
5. Answer with `{ "reference": "<random id>" }`. Never put patient details in URLs, logs or email.
6. Allow cross-origin requests only from the site's own address.

Turn the endpoint on only after test faxes with made-up patients arrive and the pharmacy approves the workflow.
