# Trance Events and Management — Trance Fresh Glass Website

A responsive corporate website and protected admin workspace built for **Trance Events and Management** using the **Trance Fresh Glass** light glassmorphism design system.

## Architecture & Cost Constraints

- **Framework**: React 18, TypeScript, Vite, React Router v6
- **Styling**: Custom CSS design tokens (`src/styles/tokens.css`), reusable `GlassPanel` component (`src/components/ui/GlassPanel.tsx`), solid fallback for browsers without `backdrop-filter`, mobile blur reduction, and full `prefers-reduced-motion` support
- **Typography**: Montserrat (Google Fonts)
- **Icons**: Local vector outline & duotone icon library (`src/components/icons/BrandIcons.tsx`) styled in a Flaticon corporate aesthetic — zero emojis, zero paid icon CDNs
- **Firebase (Spark Plan Safe)**:
  - Uses **Firebase Authentication** and **Cloud Firestore ONLY**
  - **No Firebase Storage** and **No Blaze billing**
  - Uploaded images are compressed client-side to Base64 data URLs (`src/lib/imageCompressor.ts`) and saved in separate Firestore `/media` documents

## Scripts

- `npm run dev` — Start development server
- `npm run typecheck` — Run TypeScript type check
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit & component tests
- `npm run build` — Build production bundle

## Admin entry
- Click the public navbar logo five times in succession to open the workspace sign-in. The old /admin routes are not supported. The gesture is a discoverability feature, not a security boundary; Firebase Auth and Firestore admin rules remain required.

## Contact & inquiry emails
- Public phone/email and separate FormSubmit notification recipient are editable in Admin Settings.
- General, service and booking forms save a record first and post a table-format notification to the FormSubmit AJAX endpoint. Recipient activation and actual inbox delivery must be verified before launch. FormSubmit may retain submitted data for 30 days; disclose this in the production privacy policy.
- FormSubmit acceptance is not proof of inbox delivery. Public Firestore records remain pending until Admin verifies or manually retries, because public users cannot update inquiry records. Check the reference in the inbox before retrying.
- Local preview submissions save in this browser only (not a shared database). Automated tests mock all FormSubmit requests and do not email real recipients.
## Deployment
- Vercel: Import this GitHub repository, select Vite, use npm ci, npm run build, and dist. vercel.json rewrites valid SPA routes; unknown static routes use public/404.html copied into dist. Dynamic unknown service slugs are handled by the app.
- Apache/Hostinger: upload the contents of dist, including .htaccess and 404.html, into the site document root.
- Production: The verified Trance Firebase Web SDK public config is used on tranceevents.in and www.tranceevents.in. For other deployments, set all five VITE_FIREBASE_* variables from the intended Firebase web app. Enable Email/Password authentication and provision authorized administrators in the admins collection. Deploy the reviewed Firestore rules and indexes separately. Add the Vercel/custom domain to Firebase Auth authorized domains. Do not publish private service-account credentials. Without Firebase, the hosted admin and online inquiry forms intentionally cannot operate as if connected to a shared database; local preview continues to work.
- Verify the public contact email spelling, published content, the FormSubmit activation and actual inbox delivery before going live. No deployment is performed by pushing source.
- Vercel Hobby is for personal/non-commercial use; a client business needs an appropriate commercial hosting plan.
