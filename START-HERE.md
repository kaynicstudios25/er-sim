# ER Psych Interview Simulator — How to Put It Online

Hi Dr. Groom! This guide takes you from the zip file to a live website.
No coding required. Just follow the steps in order. Take your time.

Total time: about 15 minutes.

---

## What's in this folder

You don't need to open or edit any of these. They're already done:

- **index.html** — the simulator itself
- **netlify/functions/claude.js** — the secure piece that protects your key
- **netlify.toml** — a small settings file
- **START-HERE.md** — this guide

---

## STEP 1 — Get your Anthropic API key (about 3 min)

This is a separate thing from your normal Claude subscription. It's how the
patients and the preceptor "think." It costs pennies per interview, billed to
a small prepaid balance.

1. Go to **console.anthropic.com** and sign in (or sign up).
2. On the left, click **API Keys**.
3. Click **Create Key**. Name it something like "ER Sim."
4. **Copy the key** and paste it somewhere safe for a minute (Notes app is fine).
   It looks like `sk-ant-...` and you only see it once.
5. Click **Billing** on the left and add a small amount of credit
   (even $5 lasts a long time for student practice).

> Keep that key private — treat it like a password. Don't paste it into the
> simulator or share it. We'll give it to Netlify safely in Step 4.

---

## STEP 2 — Make a free Netlify account (about 2 min)

1. Go to **netlify.com** and click **Sign up**.
2. Signing up with email is perfectly fine. Verify your email if asked.
3. You'll land on a dashboard. Leave this tab open.

---

## STEP 3 — Upload the folder (about 2 min)

1. **Unzip the file I gave you** (`er-sim.zip`).
   - On Windows: right-click the zip > "Extract All."
   - On Mac: double-click the zip.
   - You'll get a folder called **er-sim**.
2. In your Netlify dashboard, look for the **"Sites"** area. There is a box that
   says something like **"Want to deploy a new site without connecting to Git?
   Drag and drop your site output folder here."**
   (If you don't see it, click **"Add new site"** > **"Deploy manually."**)
3. **Drag the whole `er-sim` folder** onto that box and drop it.
4. Netlify will upload and build it. After a few seconds you'll get a live web
   address like `https://random-name-12345.netlify.app`.

> The site is live now — but it won't work YET, because it still needs your key.
> That's the next (and last) important step.

---

## STEP 4 — Give Netlify your key (about 3 min) — DON'T SKIP

1. In Netlify, with your new site open, click **Site configuration**
   (sometimes called **Site settings**).
2. In the left menu click **Environment variables**.
3. Click **Add a variable** > **Add a single variable**.
4. Fill it in EXACTLY like this:
   - **Key:**  `ANTHROPIC_API_KEY`
     (type it exactly — all capitals, with the underscores)
   - **Value:** paste your `sk-ant-...` key from Step 1
5. Save.
6. Now redeploy so the key takes effect: go to the **Deploys** tab and click
   **Trigger deploy** > **Deploy site**. Wait for it to say "Published."

---

## STEP 5 — Try it! (about 1 min)

1. Click your site's web address (the `...netlify.app` link).
2. Pick a patient — try **Marcus Webb** first.
3. Type a question like: *"Hi Marcus, can you tell me what brought you in today?"*
4. The patient should answer, and the orange **Preceptor** note should appear
   with instant feedback. The checklist on the right lights up as you go.
5. When done, click **End & Debrief** for a scored evaluation.

That's it — you're live. Share the link with your students.

---

## Renaming your site (optional, nice to have)

To get a cleaner address like `er-psych-sim.netlify.app`:
- Netlify > **Site configuration** > **Change site name** > type your preferred name.

---

## Installing it as an app on a phone (optional)

Your site is now an installable app. Once it's live, anyone can add it to their
phone's home screen with an icon — no app store needed.

**On iPhone/iPad (Safari):**
1. Open your `...netlify.app` link in Safari.
2. Tap the **Share** button (the square with an arrow).
3. Scroll down and tap **Add to Home Screen**.
4. Tap **Add**. The green-cross icon appears on the home screen and opens
   full-screen like a normal app.

**On Android (Chrome):**
1. Open the link in Chrome.
2. Tap the **three-dot menu** (top right).
3. Tap **Add to Home screen** (or **Install app**).
4. Confirm. The icon appears in the app drawer.

**On a computer (Chrome/Edge):**
- Look for a small **install icon** in the address bar, or use the menu >
  **Install ER Psych Interview Simulator**.

Share these short instructions with your students along with the link.

---

## If something doesn't work

**The patient never replies / I see an error.**
- Almost always this means Step 4 wasn't completed or the variable name has a
  typo. It must be exactly `ANTHROPIC_API_KEY`. Fix it, then re-run the
  "Trigger deploy" in Step 4.

**"Missing ANTHROPIC_API_KEY" message.**
- The key variable isn't saved or you didn't redeploy after adding it. Redo
  Step 4, including the Trigger deploy part.

**It worked in preview but not on the live site.**
- That's expected before Step 4. The live site needs the key added in Netlify.

**It says I'm out of credit / billing error.**
- Add a little credit at console.anthropic.com > Billing (Step 1).

---

## Roughly what it costs

Each student question is one short exchange. Practice sessions typically cost a
few cents each. A $5–$10 balance covers a lot of student practice. You can set a
monthly spending limit in the Anthropic console > Billing if you want a hard cap.

You've got this. — built for you to be drag-and-drop simple.
