# thepiash.com

Personal portfolio built with Next.js 14 (App Router), TypeScript and Tailwind CSS. Hosted on Vercel.
There is no CMS or database: all content lives in this repository.

## Where to edit things

| What | Where |
| --- | --- |
| Hero text, timeline, experience, certifications, social links | `lib/siteSettings.ts` |
| Capabilities cards | `lib/capabilities.ts` |
| Projects (one Markdown file each) | `content/projects/` (see the README there) |
| Blog posts | `lib/posts.ts` |
| CV download | `public/cv.pdf` |
| Profile photo | `public/photo-v2.jpg` |
| Colors and fonts | `app/(site)/globals.css`, `tailwind.config.js` |
| Contact details (email is hidden from the page) | `lib/contact.ts` |

Commit to GitHub and Vercel redeploys automatically.

## Run locally

```bash
npm install
npm run dev
```

## Geofence Generator

`public/tools/geofence-generator.html` with server-side proxy routes in `app/api/tools/`. Provider keys are
optional environment variables (see `.env.example`); users can also paste their own key in the tool.
