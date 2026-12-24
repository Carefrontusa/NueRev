# NUE REV — GitHub update v36

This cumulative source patch includes the earlier video, A2P consent, privacy/terms and the new HighLevel integration.

1. Unzip this archive. Open https://github.com/Carefrontusa/NueRev and upload the extracted files and folders to the repository root, replacing matching files and preserving the src/ and api/ paths. Do not upload the ZIP itself. Keep all other existing files and assets.
2. Commit the changes to the main branch. In Netlify, check Deploys and wait for Published. The existing build command and publish directory are unchanged.
3. Open https://nuerev.io over HTTPS (a local/ChatGPT preview intentionally does not send data).
4. In GoHighLevel go to Sites > Forms > Submissions > External Forms. Send one distinctly named test inquiry through each of the five lead locations: homepage assessment, /assessment/, /contact/, /partner-application/, and /solution-provider/. Verify each submission and the corresponding contact record. Map custom fields and both separate SMS consent checkboxes. Unchecked or absent consent does not authorize texts.
5. Configure the lead workflows, notifications and pipelines. Gate transactional and marketing SMS separately on explicit affirmative consent and respect STOP/DND. Confirm form data and attribution are mapped. Test an inquiry without a phone and without SMS permission.
6. The integration uses the supplied HighLevel external tracking snippet. It captures actual submit events; it does not supply a documented delivery receipt. The site does not redirect form submissions to Calendly, and separate booking CTAs still work. If you need confirmed delivery resilient to blocked client scripts, connect a secure server-side GHL receiver instead.

Do not share private webhook keys in public source code. No private keys are included in this patch.
