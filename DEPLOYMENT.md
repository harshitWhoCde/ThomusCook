# StayScape — Cloud Deployment Guide (Railway + Render + Vercel)

Follow these steps in order to deploy **StayScape** and get a shareable live URL.

---

## Step 1: Deploy MySQL Database on Railway

1. Sign in to [Railway](https://railway.app/) and click **New Project → Provision MySQL**.
2. Open the **MySQL** service → **Variables** (or **Connect** tab) and note:
   - **Public TCP Proxy Host & Port** (under **Settings → Networking → Public Networking**, e.g. `roundhouse.proxy.rlwy.net:12345`)
   - `MYSQLDATABASE` (usually `railway`)
   - `MYSQLUSER` (usually `root`)
   - `MYSQLPASSWORD`
3. *(Optional)* You can also connect **MySQL Workbench** to that Railway public host/port and run [database/schema.sql](database/schema.sql) + [database/seed.sql](database/seed.sql), **OR** simply set `JPA_DDL_AUTO=update` in Step 2 so Spring Boot + `DataSeeder` automatically create the tables and seed the 5 hotels & 30 nearby places on first startup!

---

## Step 2: Deploy Spring Boot Backend on Render

1. Push your `d:\thomasCook` repository to **GitHub**.
2. Sign in to [Render](https://render.com/) and click **New + → Web Service** (or **New + → Blueprint** using [render.yaml](render.yaml)).
3. If creating manually:
   - **Root Directory**: `backend`
   - **Environment / Runtime**: `Docker`
   - **Instance Type**: `Free`
   - **Health Check Path**: `/api/hotels`
4. Add these **Environment Variables** in Render:
   - `DB_URL`:
     ```text
     jdbc:mysql://<RAILWAY_PUBLIC_HOST>:<RAILWAY_PUBLIC_PORT>/<MYSQLDATABASE>?useSSL=true&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata
     ```
   - `DB_USERNAME`: `<MYSQLUSER>` (e.g. `root`)
   - `DB_PASSWORD`: `<MYSQLPASSWORD>`
   - `JPA_DDL_AUTO`: `update` *(change to `validate` after first boot if desired)*
   - `CORS_ALLOWED_ORIGINS`: `https://*.vercel.app` *(or your exact Vercel domain once Step 3 finishes)*
   - `STAYSCAPE_TAX_RATE`: `0.00`
5. Click **Create Web Service** and wait for the Docker build & deployment to finish.
6. Copy your live Render URL (e.g., `https://stayscape-backend.onrender.com`) and verify:
   `https://stayscape-backend.onrender.com/api/hotels` returns the 5 seeded hotels JSON!

> **Note on Render Free Tier:** Free Render services sleep after 15 minutes of inactivity and take ~30–50 seconds to wake up on the first request.

---

## Step 3: Deploy Angular Frontend on Vercel

1. Open [frontend/vercel.json](frontend/vercel.json) and replace `YOUR-RENDER-BACKEND.onrender.com` with your actual Render backend domain from Step 2:
   ```json
   {
     "source": "/api/(.*)",
     "destination": "https://your-actual-service.onrender.com/api/$1"
   }
   ```
   Commit and push this update to GitHub.
   *(Because `environment.prod.ts` uses `apiBaseUrl: '/api'`, Vercel proxies `/api/*` straight to Render—avoiding CORS issues and keeping SPA route refreshes working via `/index.html`.)*
2. Sign in to [Vercel](https://vercel.com/) → **Add New → Project** → import your GitHub repository.
3. Configure the project:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Angular`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/stayscape-frontend/browser`
4. Click **Deploy**.
5. Once live, open your Vercel URL (e.g. `https://stayscape.vercel.app`) and test the full flow:
   Search Hotels → View Details → Book Room → Copy Reference → Explore Your Stay (Smart Stay Companion) → Manage Booking → Cancel Booking.
