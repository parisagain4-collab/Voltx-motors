# VoltX Motors

Electric dirt bike storefront for Sur-Ron Light Bee X, RFN Warrior SX-E8, and custom VoltX builds. Orders and inquiries go to [Surronelectricbike048@gmail.com](mailto:Surronelectricbike048@gmail.com).

Live site: [https://parisagain4-collab.github.io/Voltx-motors/](https://parisagain4-collab.github.io/Voltx-motors/)

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

The static site is written to `dist/`. Asset paths are relative (`base: './'`) and routing uses hashes, so the same build works on GitHub Pages, Vercel, and Netlify.

## Deploy

- **GitHub Pages:** pushes to `main` run `.github/workflows/deploy-pages.yml`.
- **Vercel:** import the repo; `vercel.json` is included.
- **Netlify:** import the repo; `netlify.toml` builds with `npm run build` and publishes `dist`.

## Orders

Checkout, contact, custom-build, and in-chat callback forms post to FormSubmit for `Surronelectricbike048@gmail.com`. If FormSubmit is unavailable, the site falls back to a `mailto:` link.

## Sales assistant

The on-site concierge runs entirely in the browser, so GitHub Pages needs no API key. It qualifies riders, recommends bikes from the live catalog, handles common dealership questions, and can book a callback.

To send conversation history to a live LLM later, set `VITE_AI_PROXY_URL` at build time. If that request fails or the variable is unset, the local dealership engine answers instead.

```bash
# optional
VITE_AI_PROXY_URL=https://your-proxy.example/chat npm run build
```
