# Loplao — Mac iOS Build & App Store Connect Guide

_Zero secrets inside this file — safe in GitHub so you can open it directly on your Mac._

## 1. Run One Command in Mac Terminal

If `tibetan-frontend` is **not** cloned yet on your Mac:
```bash
git clone https://github.com/PeterS111/tibetan-frontend.git
cd tibetan-frontend
bash build_ios.sh
```

If `tibetan-frontend` **is already** cloned on your Mac:
```bash
cd path/to/tibetan-frontend
git pull
bash build_ios.sh
```

`build_ios.sh` automatically creates `.env.local` (Clerk Production), installs dependencies + `@capacitor/ios`, builds Next.js, adds iOS, generates icons, syncs Capacitor, and opens **Xcode**.

---

## 2. Three Quick Settings in Xcode
Click **`App`** (top of left sidebar) → select the **`App`** target:

1. **Signing & Capabilities tab:**
   - Team: **`Piotr Sawicki (DGGMU89P2C)`**
   - Check **Automatically manage signing**
   - Confirm Bundle Identifier: **`com.learntibetan.app`**
   - Click **`+ Capability`** → add **`Sign in with Apple`**

2. **Info tab → URL Types → `+`:**
   - **Identifier:** `google`
   - **URL Schemes:** `com.googleusercontent.apps.547077621528-sb5lttlknqrc7vfdchhbmi5a1rdcueq6`

3. **Info tab → Custom iOS Target Properties → `+`:**
   - **`App Uses Non-Exempt Encryption`** (`ITSAppUsesNonExemptEncryption`, Boolean) → **`NO`**
   - **`Privacy - Microphone Usage Description`** (`NSMicrophoneUsageDescription`, String) →
     `Loplao uses your microphone when you practise speaking Tibetan with the AI Tutor.`

---

## 3. Archive & Upload to App Store Connect
1. In Xcode's top bar, set the target device to **`Any iOS Device (arm64)`**.
2. Click **Product → Archive**.
3. When **Organizer** opens, click **`Distribute App` → `App Store Connect` → `Upload`**.
4. Wait ~5 minutes — your build appears in **App Store Connect → TestFlight** (for instant iPhone testing) and under **Build `+`** on your **`Loplao — Learn Tibetan` (`6817258252`) → 1.0 Prepare for Submission** page!
