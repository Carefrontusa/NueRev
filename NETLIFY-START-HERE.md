# NueRev — Netlify setup

Version 32 — new homepage headline and social-share image; all other features from version 31 retained. All 37 generated pages and automated regression checks passed.

## Upload your website
Use the separate NueRev-Netlify-Deploy-v32.zip at https://app.netlify.com/drop. The zip includes index.html at the root; no build needed. Preview and test your Netlify URL, then add nuerev.io under Domain management.

## Connect your domain
Keep existing Spaceship name servers and Google Workspace email DNS records. Use the precise Netlify DNS settings shown for your site. Standard external DNS: apex @ A 75.2.60.5 (or supported ALIAS to apex-loadbalancer.netlify.com, not both) and www CNAME to your actual Netlify project .netlify.app hostname. Only replace conflicting website records, not Google Workspace MX, TXT, SPF, DKIM, DMARC or GHL mail records. Confirm SSL and both domain variants.

## Source / GitHub
This source archive is for a private GitHub repository or further development. Extract the files before uploading to the repository root. Netlify: import your Git repository, main branch, build command npm run build, publish directory dist. netlify.toml contains the build settings. For local development, use Node 20+, run npm run build then npm test. 

## GoHighLevel
The GHL receiving workflow/API is not connected. Current forms use a booking fallback; CareFront Calendly is the existing working consultation link. Do not store the secret webhook in client code. Connect secure Netlify serverless function or approved GHL embedded form and test durable CRM records and follow-ups before lead generation. GA4 remains unset. Verify mobile video playback; audible autoplay may require a browser gesture.

## Documentation
https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart/
https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/
https://www.spaceship.com/knowledgebase/dns-records-types/

See README.md for more technical details.
