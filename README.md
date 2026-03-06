# 🎨 Event Caricature Studio

Transform photos into personalized artwork for birthdays, work anniversaries, and special events — powered by free AI providers with optional Firebase history and one-click Vercel deployment.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/YOUR_REPO)

---

## ✨ Features

- 🆓 **Free image generation** via Pollinations AI & Puter.js — no API key needed
- 🔐 **Google Sign-In** (Firebase Auth) — optional but saves your history
- 🗂️ **Generation history** — saved to Firestore + Firebase Storage per user
- 🚀 **One-click Vercel deploy** with GitHub Actions CI/CD
- 🎨 Multiple art styles: Caricature, Anime, 3D Render, Watercolor, Comic Book, and more

---

## 🚀 Quick Start (Local Dev)

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO
cd YOUR_REPO
npm install

# Copy env template and fill in your Firebase values
cp .env.example .env.local

npm run dev
# → http://localhost:5173
```

> **No Firebase?** The app works fully without it — just skip the `.env.local` step. Firebase only adds Google Sign-In and generation history.

---

## 🔧 Setup Guide

### Step 1 — Firebase (free tier is plenty)

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project**
2. **Authentication** → Sign-in method → Enable **Google**
3. **Firestore Database** → Create database → Start in **test mode**
4. **Storage** → Get started → Default rules are fine to start
5. **Project Settings** → Your Apps → **Add web app** → copy the config values
6. Paste them into `.env.local`:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

#### Firestore Security Rules (recommended)
In Firebase Console → Firestore → Rules, replace with:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /generations/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

#### Storage Security Rules
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /generations/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

### Step 2 — Deploy to Vercel

#### Option A: One-click (easiest)
1. Push your code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) → Import your GitHub repo
3. Add all `VITE_FIREBASE_*` environment variables in the Vercel dashboard
4. Click **Deploy** ✓

#### Option B: Vercel CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```

---

### Step 3 — GitHub Actions (auto-deploy on push)

Add these secrets to your GitHub repo under **Settings → Secrets → Actions**:

| Secret | Where to find it |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase Project Settings |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Project Settings |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project Settings |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Project Settings |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Project Settings |
| `VITE_FIREBASE_APP_ID` | Firebase Project Settings |
| `VERCEL_TOKEN` | vercel.com → Settings → Tokens |
| `VERCEL_ORG_ID` | `vercel env pull` or Vercel project settings |
| `VERCEL_PROJECT_ID` | `vercel env pull` or Vercel project settings |

Once set, every push to `main` auto-deploys to production. Pull requests get a preview URL.

---

## 🆓 Free AI Providers

| Provider | Cost | Notes |
|---|---|---|
| **Pollinations** | Free, no account | Powered by Flux. No rate limits. |
| **Puter** | Free, no account | Runs in browser via puter.js |
| Gemini | Paid API key | Add key in Settings modal |
| OpenAI | Paid API key | Add key in Settings modal |

---

## 🗂️ Project Structure

```
├── api/
│   └── openai-generate.ts     # Vercel serverless function (OpenAI proxy)
├── src/
│   ├── firebase/
│   │   ├── config.ts          # Firebase initialization
│   │   ├── auth.ts            # Google sign-in helpers
│   │   └── history.ts         # Firestore + Storage helpers
│   ├── hooks/
│   │   └── useAuth.ts         # Auth state hook
│   ├── components/
│   │   ├── AuthButton.tsx     # Sign in / Sign out button
│   │   ├── HistoryPanel.tsx   # Generation history modal
│   │   ├── ImageUploader.tsx  # Drag-and-drop uploader
│   │   └── SettingsModal.tsx  # API key settings
│   ├── services/
│   │   └── providers.ts       # AI provider logic
│   └── App.tsx
├── .github/workflows/
│   └── deploy.yml             # CI/CD pipeline
├── .env.example               # Environment variable template
└── vercel.json                # Vercel deployment config
```

---

## 📄 License

MIT
