# Phase 11 Deployment Report — Lumen AI

## 1. Deployment Status
- **Status:** PARTIAL (Production configuration files created and local builds verified; live deployment requires user credentials/accounts).
- **Frontend URL:** Not yet deployed (Vercel)
- **Backend URL:** Not yet deployed (Render)
- **Database & Gemini Status:** Unverified locally (requires live `MONGODB_URI` and `GEMINI_API_KEY`).

## 2. Production Configuration Added
- `apps/web/vercel.json`: SPA fallback rewrite (`/(.*) -> /index.html`) for React Router on Vercel.
- `render.yaml`: Render Web Service blueprint for `apps/api` (`npm install && npm run build`, `npm start`, health check at `/api/v1/health`, and server-side env var declarations).

## 3. Environment Variables Required
### Backend (Render)
- `NODE_ENV=production`
- `MONGODB_URI` (MongoDB Atlas connection string)
- `GEMINI_API_KEY` (server-side only; never exposed to frontend)
- `GEMINI_MODEL` (e.g. `gemini-2.5-flash`)
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` (strong random secrets)
- `FRONTEND_ORIGIN` (exact Vercel frontend URL for CORS)

### Frontend (Vercel)
- `VITE_API_BASE_URL` (e.g. `https://<your-render-service>.onrender.com/api/v1`)

## 4. Manual Steps Requiring User Action
1. Push the repository to GitHub (confirming no `.env` files are committed).
2. Create a MongoDB Atlas cluster, allow Render's outbound IPs (or restricted network access), and copy `MONGODB_URI`.
3. Deploy `apps/api` on Render using `render.yaml` and set all secret environment variables.
4. Deploy `apps/web` on Vercel (root directory `apps/web`), set `VITE_API_BASE_URL`, and update `FRONTEND_ORIGIN` on Render to match the Vercel URL.
5. Verify `/api/v1/health`, signup/login, Doubt Box AI response, and data isolation on the live URLs.
6. Complete formal legal/DPDP review before public launch.
