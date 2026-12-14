# Mr Sparkle Swimming Pool Services Website

Fresh Next.js website for `mrsparklepools.com.au`.

Business details used on the site:

- Mr Sparkle Swimming Pool Services
- Owner: Shannon Stevens
- ABN: 98 417 610 810
- Email: sales@mrsparklepools.com.au
- Phone: 0487 569 095
- Location displayed publicly: Brisbane, QLD
- Service areas: Brisbane, Logan, Ipswich, Redlands, Gold Coast surrounds

No residential address is displayed. No GoDaddy login, password, domain authority code, or transfer code is needed for this project.

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

If port 3000 is busy, Next.js may offer another local port.

## Build

```bash
npm run build
```

Optional production preview after a successful build:

```bash
npm run start
```

## Deploy

Recommended simple path:

1. Create a GitHub repository for this project.
2. Push the `website-v1` branch.
3. Import the repository into Vercel.
4. Set the production branch after review.
5. Add the custom domain `mrsparklepools.com.au` in Vercel.
6. Follow Vercel's DNS instructions in GoDaddy manually.

Do not push to `main` or `master` until Shannon approves.

## Connect `mrsparklepools.com.au` Through GoDaddy DNS

Manual DNS flow:

1. Log in to GoDaddy yourself.
2. Open DNS management for `mrsparklepools.com.au`.
3. In Vercel, add `mrsparklepools.com.au` and copy the DNS records Vercel shows.
4. In GoDaddy, add or update the records exactly as Vercel provides them.
5. Common Vercel setup is an apex `A` record plus a `www` `CNAME`, but use the current values shown by Vercel at deployment time.
6. Wait for DNS propagation.
7. Confirm both `mrsparklepools.com.au` and `www.mrsparklepools.com.au` resolve correctly.

This repo does not need GoDaddy passwords, domain authority codes, transfer codes, or domain transfer access.

## Contact Form Connection Options

The contact form in `src/app/contact/page.tsx` is front-end ready. It intentionally does not include secret API keys.

Places to add configuration later:

- Formspree: add the Formspree endpoint to the form `action` and use `method="POST"`.
- EmailJS: add public EmailJS client setup in a client component, but keep private values out of the bundle.
- Netlify Forms: add Netlify form attributes if deploying on Netlify.
- Resend: create a Next.js route handler such as `src/app/api/contact/route.ts` and store the Resend API key in `.env.local`.
- Vercel serverless function: create a route handler and store all secrets in Vercel Environment Variables.

Never hard-code private API keys in React components or commit them to git.

## Replace Later

- Additional real pool service photos, if desired
- Real Google review embeds or selected review snippets
- Approved Squirter product renders
- Final form delivery provider and environment variables
- Analytics or conversion tracking, if desired

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```
