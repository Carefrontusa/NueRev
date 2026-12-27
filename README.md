# NueRev — private website preview
Original multi-page static website, built with native ES modules, CSS perspective/motion, SVG diagrams and semantic HTML. No runtime dependencies or paid services. 37 unique pages, plus shared assets.

## Run locally
Node.js 20+ and Python 3:
```
npm run build
npm test
python3 -m http.server 4173 -d dist
```
Open http://localhost:4173. All routes are real index.html files; no SPA fallback required.
Source: build.mjs generates pages; src/config.mjs centralizes content and business logic; src/client.mjs houses interactive behavior; src/styles.css is the design system. src/assets contains the original videos recovered from the prior Netlify ZIP, including poster frames. The short video is 66.6 seconds (portrait); long one 250.1 seconds (landscape).

## Deployment
Vercel and Netlify configuration files are provided; use a private preview deployment first. On Vercel import the repository, select Other, build npm run build, output dist. On Netlify import source or manually upload dist. Do not connect or change the live domain until approved. The canonical is set to nuerev.io as specified in the rebrand; confirm the actual domain before launch. Regenerate the sitemap after changing it.

## Integrations
The supplied HighLevel external tracking ID is configured in `src/config.mjs`. The integration uses the official external-tracking.js script on HTTPS production NueRev domains only, and loads once when an inquiry form becomes available, before the final step. All five lead locations use named HTML forms and a genuine validated submit event with no Calendly redirect. Earlier assessment/application answers are visible in final review so the tracker can read the named fields. Website previews do not send inquiries, and the production UI reports an initiated submission rather than claiming CRM receipt. All booking links use the verified active NueRev GoHighLevel calendar. No external tracking script is loaded by the estimator/calculator. Confirm the actual submissions inside HighLevel before relying on lead capture. A blocked tracking script produces a visible error and support number. A direct secure server-side endpoint remains an alternative when confirmed receipt is required; no webhook secrets belong in browser code. The optional Vercel handler is not deployed as a Netlify function. Analytics remains disabled until a verified measurement ID is supplied.

## Verification and launch checklist
- Preview data licensing information checked against https://datasupply.ai/how-it-works (metadata-first, rights review, success-based commercialization, direct approved transfer, no guaranteed price).
- LLH public solutions page https://www.llh.com/products lists virtual urgent and primary care, prescription benefits, behavioral health, dermatology, lab testing and care navigation. Specific plan inclusion, exact co-pays, access, indemnity and coverage details must be confirmed in approved plan documentation; no guarantees advertised. Confirm preliminary 25+ W-2, PEO eligibility and calculator assumptions with program and tax professionals.
- Confirm current data licensing eligibility guidelines (20 desk based, 3 years, 5 sources are working guidelines, not guarantee); confirm exceptions and commercialization agreement.
- Video files previously present in the user's website package. Both must be approved for public use; provider branding is visible in original assets. Replace with approved unbranded versions if required.
- Verify brand/domain, agency/insurance and provider disclosure requirements; obtain review of privacy policy and terms drafts.
- Confirm contact/booking links, webhook integration and partner login; conceptual dashboard is deliberately not operational.
- Browser QA desktop: homepage, calculator all seven presets, data explorer, assessment workflow, partner selector/portal preview, contact prefill and disconnected submission error, healthcare phone, both video metadata. Responsive CSS is included; device-specific testing is still required before public release. 
- Automated tests validate all 37 generated pages and static links/assets, one h1 each, canonical/description, and the seven calculation test cases. 
- Design research: inspected Found Money Project homepage and main nav pages; borrowed general mission-first hierarchy, two conversion pathways, color atmosphere and explanatory visual approach, not their interface or claims. Secondary research included fintech product-led design patterns, not a pixel-level reproduction.

- Benefits copy: $0 cost language applies to included covered services and eligible prescriptions, based on provider materials at https://livelifehealthy.com/plan-benefits/, https://livelifehealthy.com/how-it-works/, and https://livelifehealthy.com/the-app/. Verify current actual plan documents, formulary, service limits and marketing authorization before public launch.
- Long-form editorial guides are maintained in `src/insight-content.mjs`. Each includes its own links to relevant public educational resources. All illustrations are hypothetical; they do not represent client results or plan-specific tax conclusions.


## Consultation, SEO, and conversion measurement
- /consultation/ has a direct link to the active NueRev GoHighLevel calendar (no simulated booking or confirmation). Homepage, contact, footer, closing CTAs and mobile sticky CTA link here. Confirm that the event type and availability remain correct before launch.
- SEO: 37 unique titles/descriptions, canonical URLs and sitemap, social share image plus Open Graph and Twitter metadata, machine-readable Organization, WebSite, WebPage, BreadcrumbList, Article, and opportunity-discovery Service entities. Article author is NueRev; no fabricated publication dates, prices, ratings, or reviews. Verify rich result markup and submit the production sitemap to Google Search Console and Bing Webmaster Tools after the domain is live and publicly indexable. Structured data does not guarantee indexing or ranking. See https://developers.google.com/search/docs/appearance/structured-data/breadcrumb and https://developers.google.com/search/docs/appearance/structured-data/article.
- To enable GA4 set the verified G- measurement ID in src/config.mjs (analyticsId), rebuild and deploy. Do not use another brand’s stream without approval. Measurement is opt-in and advertising signals/advertising storage are disabled. Before turning on GA4, configure the stream to disable automatic enhanced measurement form interactions and other automatic events that could send unintended data/URLs, and verify consent and event delivery in Realtime/DebugView. Review privacy disclosures and regulatory requirements with appropriate counsel.
- Events: page_view; cta_click (approved CTA types); booking_calendar_open (outbound click, not a booked call); calculator_interaction (method only); form_start, form_step_complete, form_submit_attempt, form_submission_failed; generate_lead (only on verified API acceptance); video_engagement (25%, 50%, 75%, completion). No personal form contents are included. Page location excludes query and hash; external referrer is reduced to origin. Local custom event capitalrelay:analytics is available for QA; it is ephemeral and not an analytics service. Never mark booking_calendar_open or form_submit_attempt as completed conversions. Mark generate_lead as a key event only after lead API validation; connect confirmed-booking conversion through the future calendar/CRM. Analytics ID currently unset and no external GA4 telemetry is being sent.


### GoHighLevel launch handoff

Deploy the source to GitHub/Netlify and open https://nuerev.io over HTTPS. The five lead-form names begin with nuerev-: home assessment, standalone assessment, contact, partner application and solution provider. In HighLevel, open Sites → Forms → Submissions → External Forms. Submit one uniquely identified test inquiry through each location and verify contact creation, full field mapping, and correct attribution. Map any unmapped fields and configure lead routing/notifications. The tracking snippet does not provide a documented receipt acknowledgement; do not interpret submission-attempt analytics as a confirmed lead. If stronger delivery guarantees are needed, implement a same-origin Netlify Function with a verified GHL receiver and explicit acceptance, then set config.endpoint. Test phone-present and phone-absent submissions, both SMS consent values independently, and STOP/DND before enabling SMS workflows.


### A2P SMS consent mapping

Every lead form (home assessment, standalone assessment, contact, partner application and solution provider) uses two independent optional checkboxes under Legacy Builderz LLC. The calculator does not collect inquiries. Map the affirmative checkbox values (or JSON booleans in direct endpoint mode) `sms_transactional_consent` and `sms_marketing_consent` to two separate GHL custom fields. Retain consent wording/version, submission timestamp and source in the CRM; direct endpoint mode also supports explicit consent-version and timestamp fields. Do not set SMS permission from the presence of a phone number; gate the appropriate GHL SMS workflows on their respective affirmative consent, preserve STOP/DND, and do not let a false or absent flag create an opt-in. The receiver must enforce that rule. The production tracking integration is configured but CRM delivery and field mapping must be verified; test actual opt-in capture and STOP/HELP in GHL, review the business name and campaign use cases against registration details, and finalize the privacy policy/terms and contact information before submitting for approval. The software changes alone do not guarantee carrier approval.
