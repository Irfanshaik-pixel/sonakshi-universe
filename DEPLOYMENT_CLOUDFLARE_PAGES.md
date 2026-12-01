# Deploying A Universe Called Sonakshi to Cloudflare Pages (`sonakshibirthday.online`)

## 1. Build Settings on Cloudflare Pages
1. Connect your repository to **Cloudflare Pages** (`Workers & Pages -> Create -> Pages -> Connect to Git`).
2. Configure the build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version**: `22` (`NODE_VERSION=22`)

Cloudflare Pages automatically compiles and deploys `/functions/api/[[route]].ts` alongside the `dist` bundle to power server-verified access control (`/api/auth/status`, `/api/verify-code`, `/api/auth/logout`, `/api/archive/content`, and `/api/media/mood/*`).

## 2. Server Secrets & Environment Variables (Required)
In **Cloudflare Pages -> Settings -> Environment Variables** (for both **Production** and **Preview**), add as **Encrypted Secrets**:
- `UNIVERSE_ACCESS_CODE`: The private special code Sonakshi enters on Page 2 (`Before you enter…`).
- `SESSION_SECRET`: A long random secret string (`openssl rand -hex 32`) used to sign `HttpOnly` session cookies across isolates.

Optional Firebase overrides (if not reading `firebase-applet-config.json`):
- `VITE_FIREBASE_*` public web config keys only.

Never place `UNIVERSE_ACCESS_CODE` or `SESSION_SECRET` in any `VITE_*` variable, HTML, CSS, or client JavaScript.

## 3. Custom Domain & Edge Protection (`sonakshibirthday.online`)
1. In Cloudflare Pages -> **Custom domains** -> **Set up a custom domain**, enter `sonakshibirthday.online` (and `www.sonakshibirthday.online` with a redirect rule).
2. Enable **Full (strict)** SSL/TLS mode.
3. **Recommended Cloudflare WAF Rate Limiting**:
   - Create a WAF Rate Limiting rule on `sonakshibirthday.online/api/verify-code` (`POST`) limiting failed or repeated requests (e.g., max 5 requests per 10 minutes per IP) to reinforce the server-side rate limiter across all Cloudflare edge nodes.
4. **Optional Cloudflare Access (Zero Trust Edge Gate)**:
   - For additional network-level protection over `sonakshibirthday.online`, configure **Cloudflare Zero Trust -> Access -> Applications -> Self-hosted** covering `sonakshibirthday.online` (or `/api/*` and `/src/assets/*`) with an Email One-Time PIN policy limited strictly to Sonakshi, Irfan, and invited friends.
5. Note on `/src/assets/*`: Set a Cloudflare Transform Rule or `_routes.json` / Cloudflare Access policy blocking unauthenticated direct requests to `/src/assets/*` so raw mood images can only be retrieved via `/api/media/mood/*` after verification.

## 4. Authorize Domain in Firebase Authentication (Required)
1. Open the **Firebase Console** -> **Authentication** -> **Settings** -> **Authorized domains**.
2. Add `sonakshibirthday.online` and your `*.pages.dev` preview domain so Google Sign-In popups work seamlessly for curator studio access and friend wish submissions.

## 5. Private Media Hosting (Free-Tier Friendly)
- Keep Firestore documents lightweight (metadata and HTTPS links only).
- Host private high-resolution WebP photos and MP4 birthday reels on **Cloudflare R2** (10 GB free storage, zero egress fees) behind signed URLs or an authenticated Worker, then add those `https://` links inside the **Curator Studio**.
