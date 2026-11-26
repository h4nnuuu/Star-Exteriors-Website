# Star Exteriors — website starter

A responsive premium black / maroon website for **Star Exteriors**, the promoted brand of **Star Aluminium Glass Works**, Vijayawada. Built with plain HTML, CSS and JavaScript so it can be hosted free on Cloudflare Pages.

## Included

- `index.html` — homepage, local business metadata, services, image references, portfolio, Google profile link, map, contact form and enquiry popup.
- `style.css` — responsive design, reduced-motion support, reveal animations and mobile contact bar.
- `script.js` — navigation, scroll progress, scroll depth, session popup, lightbox and form handling.
- `Code.gs` — Google Apps Script endpoint to save enquiries in Google Sheets and notify a Telegram chat.
- `sitemap.xml`, `robots.txt` — basic crawl files.

## Important before publishing

1. The website currently uses **Unsplash stock image references** as design placeholders. They are not Star Exteriors project photographs. Replace them with your own completed-work photos for credibility and better local conversion.
2. Google review count/rating and business hours are not displayed because they have not been live-verified. The Google profile link is provided.
3. The form is intentionally not pretending to work until its receiver is configured. Until then it shows a clear message and offers phone/WhatsApp contact.
4. Check the address, phone, business hours, service list, map pin and all image rights/details before launch.
5. Do not publish real customer reviews unless copied accurately from the official Google Business Profile with permission as appropriate.

## Step A — create a Google Sheet

1. Open https://sheets.google.com and create a blank spreadsheet named `Star Exteriors Enquiries`.
2. Copy the spreadsheet ID from its URL: the long value between `/d/` and `/edit`.
3. Keep the sheet private; only share it with people who need access.

## Step B — create the Telegram bot and get your chat ID

1. Open Telegram and search for the official `@BotFather` account (verify the username).
2. Send `/newbot`, follow the prompts, and copy the bot token. Treat it like a password.
3. Open your new bot using its `t.me/...` link and press **Start** or send `/start`.
4. To get your chat ID, open this URL in a browser after starting the bot: `https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates` (replace `YOUR_BOT_TOKEN`). Find `message.chat.id` in the response. Do not share the token publicly; after setup, remove it from browser history.
5. The phone number alone does not identify a Telegram chat. The chat ID is needed for delivery.

## Step C — configure Apps Script

1. From your Sheet choose **Extensions → Apps Script**.
2. Open `Code.gs` in this project, copy all of it, and paste it into the Apps Script editor, replacing the starter code.
3. Click **Project Settings** (gear) → **Script Properties** → **Add script property**. Add these properties:
   - `SHEET_ID` = the spreadsheet ID from Step A
   - `TELEGRAM_BOT_TOKEN` = your bot token
   - `TELEGRAM_CHAT_ID` = your personal/chat ID
4. In Project Settings, set the time zone to `Asia/Kolkata`.
5. Click **Deploy → New deployment**. Select type **Web app**. Execute as **Me**. Who has access: **Anyone** (the website needs to submit without a Google login). Review the warning and deploy.
6. Authorize the requested Google permissions. Copy the Web app URL ending in `/exec`.
7. Test the endpoint by opening it in a browser; it should show an online JSON message. Then send a test enquiry from the deployed website and verify both the Sheet row and Telegram message.
8. If you edit Apps Script later, use **Deploy → Manage deployments → Edit → New version → Deploy**.

**Security note:** An Apps Script web app set to “Anyone” is publicly callable. This starter validates fields, limits lengths, uses a short duplicate-submit cache and a lock, but it is not an advanced anti-abuse service. Do not collect sensitive data. If spam becomes a problem, add a server-side CAPTCHA verification or move to a backend with stronger rate limiting. Never put the Telegram token in frontend files.

## Step D — connect the frontend

1. Open `script.js`.
2. At the top, find `const CONFIG = { enquiryEndpoint: '' };`
3. Paste your Apps Script `/exec` URL between the quotes, e.g. `const CONFIG = { enquiryEndpoint: 'https://script.google.com/macros/s/DEPLOYMENT_ID/exec' };`
4. Save and test both the delayed popup and permanent contact form. The page only reports success after the endpoint returns a confirmed result. A failed Telegram alert is marked in the Sheet even if the lead itself was saved.

## Step E — GitHub + Cloudflare Pages (free static hosting)

1. Create a GitHub account at https://github.com and a new repository named `star-exteriors-site`.
2. Upload all files in this folder to the repository root (`index.html` must be at the root, not inside an extra nested folder). Commit the files.
3. Create/sign in at https://dash.cloudflare.com and open **Workers & Pages → Create → Pages → Connect to Git**.
4. Select the GitHub repository. Framework preset: **None**. Build command: leave blank. Build output directory: `/` or `.` as accepted by the current setup. Deploy.
5. Cloudflare gives a temporary `*.pages.dev` address. Test mobile, desktop, forms, WhatsApp and map there first.
6. In the Pages project choose **Custom domains → Set up a custom domain** and enter `starexteriors.in`.
7. Follow Cloudflare's exact DNS instructions. For the simplest setup, Cloudflare may ask you to move the domain's nameservers from GoDaddy to the two nameservers it provides. In GoDaddy → Domain → DNS/Nameservers, choose custom nameservers and enter the exact Cloudflare nameservers. Do not guess DNS records; use the values shown in your Cloudflare dashboard.
8. Wait for DNS and SSL activation, then test `https://starexteriors.in` and `https://www.starexteriors.in` if you configure both. Choose one canonical domain and redirect the other.
9. Submit the sitemap in Google Search Console: https://search.google.com/search-console (verify the domain first).

## Image references and UI direction

The visual direction uses a dark architectural editorial layout, restrained maroon highlights, large type, generous whitespace, glass-like image overlays, asymmetric project grids and subtle scroll depth. Current image URLs are replaceable Unsplash references; swap each image `src` in `index.html` with optimized WebP/AVIF files of your actual installations. Keep alt text factual and descriptive.

## Free-tier notes

- Cloudflare Pages static hosting and GitHub public/private repositories have free options, subject to their current plan limits and terms.
- Google Apps Script and Sheets have quotas/limits that can change; check the current Google Apps Script quotas page before relying on high enquiry volume: https://developers.google.com/apps-script/guides/services/quotas
- Telegram Bot API is free for ordinary bot messaging, subject to Telegram's platform rules and rate limits.
- A domain name is not free; the domain registration/renewal at GoDaddy remains a separate cost.
- Google Fonts and external Unsplash images require internet access and may affect loading performance. For best speed, self-host optimized project images.

## Business details used

- Public-facing brand: Star Exteriors
- Existing business identity: Star Aluminium Glass Works
- Phone: +91 92903 38786
- Address: 1-1/18-1, NH 16 Service Road, beside Union Bank of India, Chowdary Peta, Balaji Nagar, Krishna Lanka, Vijayawada, Andhra Pradesh 520013, India
- Google profile search: https://www.google.com/search?q=star+aluminium+glass+works

Owner notification number supplied in the project brief is not used as a Telegram recipient; configure the actual Telegram chat ID as described above.
