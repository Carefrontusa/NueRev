# NueRev v35 — A2P and legal pages (cumulative v33–v35)
1. Extract this ZIP. Upload the extracted files and folders to Carefrontusa/NueRev on the main branch, preserving their paths. Keep every unrelated file and media asset. Do not upload the ZIP itself.
2. Commit to main and confirm Netlify publishes the new deploy.
3. Verify /contact/, /privacy/, /terms/, /assessment/, /partner-application/ and /solution-provider/ on nuerev.io.
4. Connect a verified GoHighLevel receiving workflow when ready; the current form is local-only and booking is the working fallback. The optional API example is not an active Netlify endpoint.
5. Map sms_transactional_consent and sms_marketing_consent as separate booleans, and retain sms_consent_version and sms_consent_recorded_at with the lead. Never imply consent from the presence of a phone number. Confirm opt-out suppression, support, and exact business identity/campaign information before sending texts. Review legal policies with appropriate counsel and verify the registration contact matches +1 904-352-8591.

Includes the video phone hover and scroll-audio updates, contact copy removal, independent optional SMS checkboxes on phone-collecting forms, visible legal links at form bottom, updated Privacy Policy and Terms & Conditions, and consent-mapping tests. No CRM integration or A2P approval is claimed.

Run npm run build && npm test.
