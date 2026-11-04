# Fins Electric: launch steps

For the owner. Plain steps in order. Nothing here has been done yet: the site is built and committed on this PC only (`C:\dev\pending-site-fixes\Fins-Electric`, branch `main`). No GitHub repo, no Netlify site, nothing pushed, nothing deployed.

**Before you start, two things to decide:**
- Launch day is also **number switchover day** (step 5). Pick a day when you can do steps 3 to 5 together, ideally a weekday morning.
- The domain step (4) needs whoever controls finselectric.com. Ask Stephen first (questions below), because that can take days.

---

## 1. Create the GitHub repo and push

1. Go to https://github.com/new (signed in as **boogmasterjones**, like the other client sites).
2. Repository name: `Fins-Electric`. Choose **Private**. Leave "Add a README", ".gitignore" and "license" all **unticked** (the repo must be empty).
3. Click **Create repository**.
4. Open **PowerShell** and paste this whole block:

```powershell
cd C:\dev\pending-site-fixes\Fins-Electric
git status
git remote add origin https://github.com/boogmasterjones/Fins-Electric.git
git push -u origin main
```

`git status` should say "nothing to commit, working tree clean". If GitHub asks you to sign in, use the browser window it opens.

(If you prefer the GitHub CLI, steps 1–4 are this one line instead: `gh repo create boogmasterjones/Fins-Electric --private --source C:\dev\pending-site-fixes\Fins-Electric --remote origin --push`)

---

## 2. Create the Netlify site from that repo, with form detection on

A production deploy uses Netlify credits (each build of a site this size costs credits; check your balance under **Billing** first, as auto-recharge was off on 10-31).

1. https://app.netlify.com → **Add new project** (or "Add new site") → **Import an existing project** → **GitHub**.
2. Pick **boogmasterjones/Fins-Electric**. If it isn't listed, click "Configure the Netlify app on GitHub" and give Netlify access to that repo.
3. Build settings fill themselves in from `netlify.toml`: build command `npm run build`, publish directory `dist`. Branch to deploy: `main`. Don't change anything.
4. Project name: `finselectric` (so the temporary address is `finselectric.netlify.app`).
5. Click **Deploy**. Wait for "Published" (about 2 minutes).
6. **Turn on form detection:** Project configuration → **Forms** → **Enable form detection**.
7. Form detection only picks up the form on the next build: **Deploys** → **Trigger deploy** → **Deploy project**. When it's done, **Forms** should list a form called **quote-request**.
8. Open `https://finselectric.netlify.app` on your phone and click around once. Don't send the form yet (step 3 first).

---

## 3. Send form leads to Stephen and to Hubert

**3a. Hubert's webhook (signed):**
1. Netlify → this project → Project configuration → **Notifications** → **Emails and webhooks** → **Form submission notifications** → **Add notification** → **HTTP POST request**.
2. Event to listen for: **New form submission**.
3. URL to notify (copy exactly):
   `https://biggify-dashboard.netlify.app/api/webhooks/netlify-forms?client=51ab2d6b-73aa-4392-8d61-e9ec1c7fedb9`
4. JWS secret token: the **same secret the other client sites use**, Hubert's `NETLIFY_FORMS_WEBHOOK_SECRET`. Copy it from the Netlify project **biggify-dashboard** → Project configuration → Environment variables → `NETLIFY_FORMS_WEBHOOK_SECRET` (click the eye icon), or from Rock Solid Tile's form notification. Paste it, don't retype it.
5. Form: **quote-request**. Save.

**3b. Email to Stephen:** same screen → **Add notification** → **Email notification** → New form submission → Stephen's inbox (the email he wants leads at; ask him) → form **quote-request** → Save. Never an agency inbox. Then put the same address in `data/site.json` → `leads.clientInbox` (Claude can do it).

**3c. Test it:** on the live site, fill in the quote form with your own name and number, tick a service, send. You should land on the thank-you page, the lead should show in Netlify → Forms, in Stephen's email, and in Hubert (Fins Electric → Results/Leads). If it isn't in Hubert within a minute, the secret in 3a doesn't match.

---

## 4. Point finselectric.com at the new site (and keep any email working)

**What we know (public records, read 2026-11-03):**
- Registered **2024-01-17**, expires **2027-01-17**, registrar **Tucows** (a wholesale registrar, so it was bought through a reseller).
- DNS is at **InMotion Hosting** (nameservers NS1/NS2.INMOTIONHOSTING.COM). The site and the domain's mail both run on one InMotion server (200.225.42.118). The old site is run by an outside vendor (its pages say "Uplift"; one form link is a "footbridge" Wufoo form, so it may be Footbridge Media, the same vendor as Kwekel's sites).
- **Email:** the domain has an MX record pointing at that same server, so **@finselectric.com mailboxes may exist**. His Facebook page lists a Gmail, so he may not use one. Find out.
- There's a Google site-verification record, so someone already has Search Console for the domain.

**Ask Stephen (one message):**
1. Who set up finselectric.com, and who do you pay for the website? Do you have a login for InMotion Hosting or a domain account?
2. Do you use any email address ending in @finselectric.com? If yes, which?
3. Who has your Google Search Console / Google account for the site?

**What's needed, in order:**
1. **Control of the domain in Stephen's name.** Best: Stephen gets the domain account login from the vendor (or has it transferred to a registrar account in his own name). He owns it; Biggify manages it.
2. **If he uses @finselectric.com email:** before changing anything, the mailboxes must keep working. Either keep InMotion's mail and change only the website records (below, and **change the MX record to `mail.finselectric.com`** with an A record for `mail` → 200.225.42.118 first, because today MX points at the bare domain, which is about to move to Netlify), or move the mailboxes to Google Workspace first. Don't touch the nameservers until this is settled.
3. **Add the domain in Netlify:** this project → Domain management → **Add a domain** → `finselectric.com`. Set the primary domain to **finselectric.com** (no www; the site's canonical addresses use the apex) and let www redirect to it.
4. **Change the DNS records** where the DNS lives (InMotion, unless he moves it):
   - `finselectric.com` A record → Netlify's load balancer `75.2.60.5` (Netlify shows the current value on the domain screen; use what it shows).
   - `www` CNAME → `finselectric.netlify.app`.
   - Keep the MX, SPF (TXT) and google-site-verification records (with the MX fix above if mail is used).
   - Or, simpler if there's no domain email: switch the nameservers to Netlify DNS (Netlify shows the four names) and recreate only the TXT records.
5. Netlify issues the HTTPS certificate on its own (Domain management → HTTPS → "Verify DNS configuration", then wait up to an hour).
6. **Check the old addresses:** open `https://finselectric.com/services/electrical-panel-upgrades` (same page, new site), `https://finselectric.com/about-us` (should land on /about), `https://finselectric.com/areas-served/north-port-fl-electrician` (should land on /locations/north-port), and `https://www.finselectric.com` (should land on https://finselectric.com).
7. Search Console (gobiggify@gmail.com): add the **Domain** property finselectric.com (DNS TXT), submit `https://finselectric.com/sitemap.xml`.
8. Tell the vendor to stop billing only **after** the new site and any mail are confirmed working.

**DNS changes need your OK every time (agency rule). Claude will not touch DNS.**

---

## 5. Number switchover: everything the same day

The site already shows **(941) 303-8839** everywhere (the Telnyx line that forwards to Stephen's cell). The rest of his listings still show (941) 946-0004. On launch day:

- [ ] **Google Business Profile** (needs gobiggify@gmail.com added as Manager first): primary phone **(941) 303-8839**; move **(941) 946-0004** to "Additional phone" for about 3 months. Website: `https://finselectric.com`. Then call the number Google shows to test it.
- [ ] **Facebook Page:** phone → 303-8839, and the **Call now** button → 303-8839. Website stays https://www.finselectric.com (or change to https://finselectric.com).
- [ ] **Instagram:** Stephen changes the contact phone in the app (Edit profile → Contact options) and the bio line if it shows a number (steps in `docs/clients/fins-electric/MESSAGE_TO_STEPHEN_INSTAGRAM_2026-11-03.md` in the platform repo).
- [ ] **Website:** live with 303-8839 (done by the launch).
- [ ] **Birdeye page:** it shows his personal cell (941) 893-9092; change it to 303-8839 or remove the number.
- [ ] **Directories, within 1–2 weeks:** Yelp, BBB, Nextdoor, Angi, Thumbtack (if listed) and anything else the citation check finds. Google only for new listings: no Bing Places or Apple Business Connect.
- [ ] **Offline:** van wrap, cards and invoices keep 946-0004 until reprinted (it still works but isn't tracked). Ask Stephen whether 946-0004 can forward to 303-8839, or be ported to Telnyx later.
- [ ] **Two days later:** re-read Google and Facebook to confirm the new number shows, and make a test call from another phone.

---

## 6. After launch: register Fins with Telnyx for texting (10DLC)

Texting from 303-8839 needs Fins registered as its own brand with its own campaign (Option A, same as the other clients). Do this once the site is live, because the carriers check the opt-in form.

**You type the EIN yourself. Claude never types or stores it.**

**Brand** (Telnyx portal → Messaging → 10DLC → Brands → Create):
- Legal company name: **FINS ELECTRIC LLC** (Sunbiz, document L24000029018; must match the IRS EIN letter exactly)
- DBA / brand name: **Fins Electric**
- Entity type: Private company. Country: US. Vertical: Construction / home services.
- EIN: **you type it** (from Stephen's IRS letter).
- Address: the address on the EIN letter (Sunbiz lists the principal address; never publish it).
- Website: `https://finselectric.com`
- Contact email / phone: Stephen's, as he wants (never publish 893-9092; it's fine as a private contact number here only if he agrees).

**Campaign** (after the brand is verified):
- Use case: **Low Volume Mixed** (customer care + account notifications).
- Description: Customer care texts from Fins Electric, a family-owned electrician in Venice, FL: callback confirmations, follow-ups on a customer's own service request, appointment reminders, and one review request after a completed job. No marketing blasts.
- Message flow / call to action (paste):
  > Customers opt in on the public quote form at https://finselectric.com/#quote (also at https://finselectric.com/contact#quote). The form has a labeled phone field and an unchecked, optional consent checkbox, separate from any other terms, with this text next to it: "By providing my phone number and checking this box, I agree to receive SMS customer care messages from Fins Electric: callback confirmations, follow-ups on my request, appointment reminders and a review request after a completed job. Message frequency varies. Message and data rates may apply. Reply STOP to opt out, HELP for help. We will not share mobile information with third parties for promotional or marketing purposes. Consent is not a condition of purchase." The checkbox links to the Privacy Policy (https://finselectric.com/privacy) and Terms (https://finselectric.com/terms), which describe the program. Customers who call or book in person are asked to reply YES to one text before anything else is sent. STOP opts out; HELP returns help.
- Privacy policy URL: `https://finselectric.com/privacy` · Terms URL: `https://finselectric.com/terms`
- Opt-in keywords: START, YES, UNSTOP · Opt-out: STOP, END, CANCEL, UNSUBSCRIBE, QUIT · Help: HELP, INFO
- Opt-in message: `Fins Electric: You're opted in to customer care texts (callbacks, appointment reminders, follow-ups). Msg frequency varies. Msg & data rates may apply. Reply HELP for help, STOP to opt out.`
- Help message: `Fins Electric: For help call (941) 303-8839 or visit finselectric.com. Msg & data rates may apply. Reply STOP to opt out.`
- Opt-out message: `Fins Electric: You're unsubscribed and won't get more texts. Reply START to opt back in.`
- Sample messages (each starts with the brand and ends with STOP):
  1. `Fins Electric: Thanks for your request! We'll call you back at this number to talk about your panel upgrade. Reply STOP to opt out.`
  2. `Fins Electric: Hi Dana, following up on the EV charger quote you asked for. Any questions, or a good time to come take a look? Reply STOP to opt out.`
  3. `Fins Electric: Reminder, we're scheduled at your home Tue between 9 and 11 AM. Reply C to confirm or call (941) 303-8839 to reschedule. Reply STOP to opt out.`
  4. `Fins Electric: Hi Dana, thanks for having us out. If you have a minute, an honest Google review really helps our family business: <Google review link> Reply STOP to opt out.`
  5. `Fins Electric: Thank you for the review! We really appreciate it. Reply STOP to opt out.`
- Embedded links: yes (the Google review link). Embedded phone: yes (303-8839). Age-gated: no. Direct lending: no.
- Then attach the number **+1 (941) 303-8839** to the campaign once it's approved (Telnyx → Numbers → the number → Messaging profile).

When the campaign is approved, tell Claude: Hubert's review requests and callback texts for Fins can then be switched on.

---

## Before or on launch day (Claude can do these on your go)

- `data/site.json`: set `stage` to `"live"`, add Stephen's lead inbox (`leads.clientInbox`) and the GA4 measurement ID (create a GA4 property named "Electrician Venice" in the account gobiggify@gmail.com can see). The build refuses `live` without the GA4 ID.
- Re-read the Google rating on the listing itself and update `business.rating.asOf` (it shows 5.0 from 18 reviews, read 2026-11-03; the badge hides itself 45 days after that date).
- Re-run `npm run check`, `npm run build`, `npm run audit`, `npm run check:pages`, and PageSpeed Insights on the live address.
