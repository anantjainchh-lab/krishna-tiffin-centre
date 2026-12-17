# Krishna Tiffin Centre (कृष्णा टिफिन सेंटर)

Mobile-first & tablet-optimized full-stack Next.js web application for **Krishna Tiffin Centre** (Owner: Rakesh Kushwaha, Behind District Hospital, Near Darshan Sweet).

## Deploy to Render (`onrender.com`)

1. Push or upload this project folder to a GitHub repository (excluding `node_modules` and `.next` — `.gitignore` is already configured).
2. Open [https://dashboard.render.com](https://dashboard.render.com) and sign in.
3. Click **New + → Blueprint** (uses `render.yaml` automatically) **or** click **New + → Web Service** and connect your GitHub repository with:
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Health Check Path**: `/api/state`
4. Click **Create Web Service** — Render will build and launch your live `https://<service-name>.onrender.com` URL.

> **Optional Persistence Note**: On Render's free tier, local files reset when the container restarts. To persist orders/subscriptions permanently across redeploys on a paid Render plan, attach a Persistent Disk (e.g., mounted at `/var/data`) and set the environment variable `DATA_DIR=/var/data`.

## Default Admin & Staff Credentials
- **Owner Admin**: `owner` (or `rakesh@krishnatiffin.in`) / `krishna@owner`
- **Sub-Admin**: `subadmin` (or `kitchen@krishnatiffin.in`) / `sub123`
- **Demo Customer OTP**: `123456` (when no SMS API key is configured)
