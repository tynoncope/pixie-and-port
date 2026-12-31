# Pixie & Port — Free Hosting, Daily Updates & Google AdSense Setup

## 1. Free Static Hosting (Zero Server Cost)
This site uses pure HTML/CSS/JS + a JSON feed, so you can host it free with HTTPS:
1. Push this folder to a **GitHub repository**.
2. Enable **GitHub Pages** (Settings → Pages → Deploy from `main`), **Cloudflare Pages**, or **Netlify**.
3. Point your custom domain (e.g. `pixieandport.com`, ~$10–12/yr) to your host — Google AdSense requires a custom domain rather than a free subdomain in most cases.

## 2. Automatic Once-a-Day Ship Locations & Prices
The included workflow [`.github/workflows/daily-update.yml`](.github/workflows/daily-update.yml) runs automatically every morning at **06:00 UTC** and updates `data/daily-feed.json`, which the site fetches automatically.

To switch from the sample snapshot to live data, add Repository Secrets in GitHub (**Settings → Secrets and variables → Actions**):
- **`VESSELFINDER_API_KEY`**: Live AIS latitude/longitude, speed, heading, and status for all 8 Disney Cruise Line ships (by IMO number). Providers with AIS APIs include VesselFinder, MarineTraffic, and AISStream.io.
- **`CRUISE_FEED_URL`**: URL returning a JSON map of `{ "cruise-id": pricePerPerson }` from a licensed cruise pricing feed or affiliate/travel-agency partner API. *(Note: Disney does not offer a free public pricing API, so partner/affiliate feeds avoid fragile scraping or Terms-of-Service issues.)*
- **`AMADEUS_CLIENT_ID` / `AMADEUS_CLIENT_SECRET`** *(optional)*: Ready for wiring into Amadeus Self-Service API to benchmark live round-trip airfare estimates.

## 3. Google AdSense Setup & Approval Checklist
The site already includes:
- Central AdSense config in `config.js`
- Clean, policy-compliant ad slot placeholders (never overlapping dropdowns or buttons)
- Required compliance pages accessible from the footer (**About & Methodology**, **Privacy Policy**, **Contact**, **Terms & Disclaimer**)
- Cookie/ad preference banner + `ads.txt` + `robots.txt` + `sitemap.xml`

When ready to monetize:
1. Publish your custom domain with helpful, original port guides and packing tips so Google sees rich, valuable content (not just empty tables).
2. Apply at **https://adsense.google.com/** and paste your `pub-XXXXXXXXXXXXXXXX` ID into both:
   - `ads.txt` (root of your domain)
   - `config.js` (`SITE_CONFIG.adsense.publisherId`, `enabled: true`, and your ad slot IDs)
3. Update `SITE_CONFIG.domain` and `SITE_CONFIG.contactEmail` in `config.js` (and `robots.txt` / `sitemap.xml`).
4. Add a Google-certified CMP banner inside AdSense if serving visitors in the EEA/UK/Switzerland.

> **Tip for Cruise Niches:** Once you have steady traffic, travel affiliate programs (hotels near Port Canaveral/Fort Lauderdale, travel insurance, and excursion marketplaces) often earn more per booking alongside display ads from AdSense.
