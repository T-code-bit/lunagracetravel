# Luna Grace Travel & Working Agency

[![Live site](https://img.shields.io/badge/Live-lunagracetravel.vercel.app-0B3D2E?style=for-the-badge)](https://lunagracetravel.vercel.app)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com)

Premium, phone-first website for a travel & working agency — built by **Brian Olela / Tribal Tech Nexus**.

**Live:** [lunagracetravel.vercel.app](https://lunagracetravel.vercel.app)

## Highlights

- **Phone-first premium design** — website-style floating pill navigation with hamburger menu, one clear primary action per screen, subtle animations with reduced-motion support.
- **Real account login** — split-screen sign-in page with email/password authentication (Supabase Auth, email confirmation), reached from a Log In nav action.
- **WhatsApp enquiries** — visitors enquire in one tap via WhatsApp (+1 (734) 967-0291), the channel clients actually use.
- **Useful downloads** — Contact & Downloads page; the USCIS Form I-765 download redirects to the official USCIS PDF, so visitors always get the latest edition.
- **Complete site** — Home, Services, About & Process, Contact & Downloads, Log In, Privacy and Terms.
- **SEO & hardening** — canonical URLs, sitemap/robots, security headers, optimised responsive hero imagery (WebP with SVG wrappers).

## Stack

HTML · CSS · JavaScript · Supabase Auth · Vercel (auto-deploys from `main`)

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Home — agency introduction and primary enquiry action |
| `services.html` | Services offered |
| `about.html` | About & process |
| `contact.html` | Contact, WhatsApp and downloads |
| `login.html` | Split-screen account sign-in |
| `privacy.html` / `terms.html` | Privacy policy and terms |

## Notes

- Auth configuration is served by `api/auth-config.js`; setup steps are documented in `AUTH_SETUP.md`. No secrets are committed to this repository.
- Images ship as SVG wrappers embedding optimised WebP/JPEG assets.

---

Website by [Tribal Tech Nexus](https://www.tribaltechnexus.co.ke) — Brian Olela, Eldoret, Kenya.
