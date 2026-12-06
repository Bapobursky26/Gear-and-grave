# Hosting Gear & Grave with Live Multiplayer

GitHub Pages only serves static files, so it cannot run `server.ts` (which powers `/ws/party` and `/api/mp/rooms`).
Here are the two easiest ways to run multiplayer from your GitHub repository:

## Option 1 (Recommended, Zero CLI): Deploy Full Repo on Render (Free)
Both the game AND the multiplayer server run on the same URL automatically.

1. Push this whole repository (including `server.ts`, `package.json`, `render.yaml`, and `src/`) to GitHub.
2. Go to [render.com](https://render.com) → **New +** → **Blueprint** (or **Web Service**).
3. Select your GitHub repository.
   - If using **Blueprint**, Render reads `render.yaml` automatically!
   - If setting up manually as a **Web Service**:
     - **Build Command:** `npm install --include=dev --legacy-peer-deps && npm run build`
     - **Start Command:** `NODE_ENV=production npx tsx server.ts`
     - **Health Check Path:** `/api/health`
4. Open your Render URL (e.g. `https://gear-and-grave.onrender.com`) — click **CO-OP** and host/join immediately.
   - *Note:* Render's free tier sleeps after ~15 minutes of inactivity, so the first visit after a break takes ~20–30 seconds to wake up.

## Option 2: Keep Playing on GitHub Pages + Connect to Your Render/Railway Server
If you want to keep your GitHub Pages link:
1. Deploy the repo to Render or Railway using Option 1 so your Node server is online.
2. Open your GitHub Pages game, click **CO-OP**, paste your Render/Railway URL into the **Multiplayer Server** box at the bottom, and click **Save & Test**.
   - You can also share a direct link like `https://yourname.github.io/your-repo/?server=https://your-app.onrender.com` so friends connect automatically!

## Private Tester / Sandbox Access (Hidden by Default)
The **Sandbox Lab (Testing)** mode is completely hidden from regular players. To grant access only to yourself or chosen testers:
1. In your Render dashboard, open your service → **Environment** → **Add Environment Variable**.
2. Set **Key** = `TESTER_ACCESS_CODE` and **Value** = any secret code you choose (you can separate multiple codes with commas like `MYCODE,FRIEND1` so you can revoke one person anytime).
3. Save & let Render redeploy.
4. Authorized testers can unlock it by either:
   - Opening `https://your-app.onrender.com/?tester=1`, **or**
   - Clicking/tapping the **Gear and Grave · The Seven Rains** title heading **5 times quickly** on the Title screen.
