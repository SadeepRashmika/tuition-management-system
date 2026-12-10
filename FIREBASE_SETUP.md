# Firebase Integration & Deployment Guide

TuitionPro is now configured to run directly with **Firebase (Authentication + Cloud Firestore + Firebase Cloud Storage)** on the client side without needing a standalone MySQL server!

---

## 🛠️ Step 1: Create a Free Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add Project** and give it a name (e.g. `tuitionpro-online`).
3. Click through the steps (Disable Google Analytics if you want a faster setup) and click **Create Project**.

---

## 🔑 Step 2: Enable Firebase Services (All 100% Free on Spark Plan)

### 1. Enable Firebase Authentication
- In the left sidebar, click **Build** $\rightarrow$ **Authentication**.
- Click **Get Started**.
- Under Sign-in method, select **Email/Password** $\rightarrow$ toggle **Enable** $\rightarrow$ click **Save**.

### 2. Enable Cloud Firestore Database
- In the left sidebar, click **Build** $\rightarrow$ **Firestore Database** $\rightarrow$ **Create Database**.
- Choose location (e.g., `asia-south1` Mumbai / Singapore for fastest latency in Sri Lanka).
- Start in **Test mode** (or paste rules from `firestore.rules`).
- Click **Enable**.

### 3. Enable Cloud Storage (for PDFs & Note Uploads)
- Click **Build** $\rightarrow$ **Storage** $\rightarrow$ **Get Started**.
- Choose default bucket settings and click **Done**.

---

## ⚙️ Step 3: Add Web App Credentials to React

1. Go to **Project Settings** (gear icon next to Project Overview) $\rightarrow$ General.
2. Scroll to "Your apps" and click the **Web icon** (`</>`).
3. Register your app (e.g., `tuitionpro-web`).
4. Copy the `firebaseConfig` object values.
5. Create a `.env` file inside the `client` directory (or edit `client/src/firebase/config.js`):

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

---

## 👤 Step 4: Create the Super Admin Account

In **Firebase Console** $\rightarrow$ **Authentication** $\rightarrow$ **Users** $\rightarrow$ click **Add user**:
- **Email:** `superadmin@tuition.lk`
- **Password:** `password123`

Then go to **Firestore Database** $\rightarrow$ create a document in the `users` collection:
- Collection ID: `users`
- Document ID: *(Use the User UID from Authentication)*
- Fields:
  - `role`: `"super_admin"` (string)
  - `full_name`: `"Super Administrator"` (string)
  - `email`: `"superadmin@tuition.lk"` (string)
  - `username`: `"superadmin"` (string)

---

## 🚀 Step 5: Run the React Application

```powershell
cd "d:\POS System Projects\Tuition Management System\client"
npm install
npm run dev
```

The system will now connect directly to **Cloud Firestore & Firebase Auth**!
