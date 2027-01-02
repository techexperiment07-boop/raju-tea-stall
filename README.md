# Raju Tea Stall — Static Website (Free Hosting Ready)

*Har Cup Mein Apnapan.*

A fast, zero-dependency static HTML5, CSS3, and vanilla JavaScript website for **Raju Tea Stall** (*Raju Tea Shop*, Kolkata), built using the real shop photographs and signboard phone number (**+91 90737 20864**).

No Node.js, PHP, database, build step, or paid API is required.

## File Structure

```text
raju-tea-stall-static/
├── index.html          # Homepage (Hero, About preview, Offerings, Packages, Review slots, Map, CTA)
├── about.html          # Story, shop highlights, and 5-photo real gallery with fullscreen Lightbox
├── services.html       # Filterable menu categories and serving/bulk inquiry packages
├── contact.html        # Direct details, validated inquiry form (WhatsApp / SMS / Copy), and Map
├── css/
│   └── style.css       # Complete responsive design system
├── js/
│   └── script.js       # Mobile nav, scroll reveals, menu filter, lightbox, form validation
├── assets/
│   └── images/         # 5 optimized real photographs (progressive JPEG, ~1.25 MB total)
├── favicon.ico
├── favicon.svg
├── robots.txt
├── sitemap.xml
└── README.md
```

## Updating Placeholders Before Launch

Only facts visible in the shop photographs are filled in. Update these once confirmed by the owner:

1. **Menu prices** — search for `[₹ —` inside `index.html` and `services.html`.
2. **Founding year & opening hours** — update the `notice-box` / `Hours` lines in `index.html`, `about.html`, and `contact.html`.
3. **Verified customer reviews** — replace the three `review-slot` placeholders in `index.html` only with real reviews.
4. **Exact Google Maps pin** — update the `maps.google.com/maps?q=...` query inside `index.html` and `contact.html` with the exact street address or coordinates.
5. **Sitemap & robots domain** — replace `https://YOUR-DOMAIN.com` in `robots.txt` and `sitemap.xml` with your live URL after deploying.

---

## Free Hosting Deployment Guide

### 1. Download the Project Folder
- Make sure you have the entire `raju-tea-stall-static` folder on your computer.
- Confirm that **`index.html` sits directly at the top level** of that folder (not inside an extra nested subfolder).
- For **Cloudflare Pages** direct upload, you can also zip the contents inside `raju-tea-stall-static` (select all files inside the folder → *Compress / Send to ZIP* so `index.html` is at the root of the zip).

---

### Option A: Deploy with Netlify Drop (Fastest — ~2 Minutes)

1. Go to **[https://app.netlify.com/drop](https://app.netlify.com/drop)** (sign up or log in with a free account so your site stays online permanently).
2. **Drag and drop** the entire `raju-tea-stall-static` folder onto the upload box.
3. Wait 10–30 seconds while Netlify uploads and publishes the files.
4. Netlify immediately gives you a free live HTTPS URL (for example `https://random-name.netlify.app`).
5. *(Optional)* Rename the free URL under **Site configuration → Change site name** (e.g. `rajuteastall.netlify.app`).

---

### Option B: Deploy with Cloudflare Pages (Fast Global CDN)

1. Log in to **[https://dash.cloudflare.com](https://dash.cloudflare.com)** (free account).
2. Open **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
3. Give your project a name (for example `raju-tea-stall`).
4. Upload the `raju-tea-stall-static` folder (or the zip whose root contains `index.html`).
5. Click **Deploy site**.
6. Your site goes live at `https://raju-tea-stall.pages.dev` with automatic global HTTPS.

---

### 4. Connecting a Custom Domain (e.g. `rajuteastall.in`)

**On Netlify:**
1. Open your site → **Domain management** → **Add a domain**.
2. Type your domain name and follow the prompt to verify ownership.

**On Cloudflare Pages:**
1. Open your Pages project → **Custom domains** → **Set up a custom domain**.
2. Enter your domain name (e.g. `rajuteastall.in` and optionally `www.rajuteastall.in`).

---

### 5. Configuring DNS Records

Log in to your domain registrar (GoDaddy, Namecheap, Hostinger, Porkbun, etc.) → **DNS Management** and add:

**If hosting on Netlify:**
- Apex / root domain (`@`): **A record** → `75.2.60.5`
- Subdomain (`www`): **CNAME record** → `<your-site-name>.netlify.app`

**If hosting on Cloudflare Pages:**
- If your domain uses Cloudflare nameservers, Cloudflare automatically creates the DNS records for you.
- Otherwise, add a **CNAME** for `www` pointing to `<your-project>.pages.dev` (and enable apex flattening or transfer DNS to Cloudflare for the root `@` domain).

DNS changes usually take **5–30 minutes** (occasionally up to 24 hours).

---

### 6. Enabling HTTPS / SSL

- Both **Netlify** and **Cloudflare Pages** automatically provision **free Let's Encrypt / Universal SSL certificates** once DNS propagates.
- On **Netlify**: verify under **Domain management → HTTPS** that the certificate is active and **Force HTTPS** is enabled.
- On **Cloudflare**: verify **SSL/TLS** mode is set to **Full** (or **Full (strict)**) and **Always Use HTTPS** is turned **On**.

---

### 7. Verifying the Live Website

After publishing, open your live URL on both desktop and mobile and confirm:
- [ ] All 4 pages load cleanly: `/`, `/about.html`, `/services.html`, `/contact.html`.
- [ ] Header navigation and mobile hamburger menu open/close smoothly.
- [ ] All 5 real photographs load sharply (and open in the Lightbox on `about.html`).
- [ ] Menu category filter tabs work on `services.html`.
- [ ] Contact form validates required fields and builds working **WhatsApp**, **SMS**, and **Copy** actions on `contact.html`.
- [ ] Floating WhatsApp button opens a chat to `+91 90737 20864`.
- [ ] Padlock icon (HTTPS) shows in the browser address bar with zero mixed-content or 404 console errors.
- [ ] `https://YOUR-DOMAIN.com/robots.txt` and `https://YOUR-DOMAIN.com/sitemap.xml` load after you replace `YOUR-DOMAIN.com`.
- [ ] Submit `sitemap.xml` inside **Google Search Console** to speed up search indexing.

## Local Preview (Optional)

You can open `index.html` directly in any browser, or run a lightweight local check with Python:

```bash
cd raju-tea-stall-static
python3 -m http.server 8080
```
Then visit `http://localhost:8080`.
