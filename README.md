# TuitionPro - Online Tuition Management System (Firebase + React)

A modern, responsive, 100% serverless **Tuition Management System** built with **React 18 + Vite + Tailwind CSS + Firebase (Auth, Firestore, Cloud Storage)**. 

No SQL or local database servers required. Runs completely free on Firebase Spark Plan.

---

## 👥 5 User Roles & Dashboards
1. **Super Admin**: System-wide control, owner management, user status toggle, global analytics.
2. **Owner**: Student registration approvals, class creation, fee tracking, financial reports.
3. **Teacher**: Class management, enrollment approval, attendance marking, lecture materials (PDF) upload, online MCQ exam creation, grading, Q&A replies.
4. **Student**: Online registration, class enrollment requests, PDF lecture downloads, MCQ online exam participation with instant scoring, assignments, attendance logs, and fee history.
5. **Card Marker**: Quick student attendance marking (Present / Late / Absent) and class-wise attendance summaries.

---

## ⚡ Quick Start

### 1. Install Dependencies
```powershell
cd client
npm install
```

### 2. Configure Firebase
- Follow the instructions in [FIREBASE_SETUP.md](file:///d:/POS%20System%20Projects/Tuition%20Management%20System/FIREBASE_SETUP.md)
- Put your Firebase credentials into `client/.env` or `client/src/firebase/config.js`.

### 3. Start the React App
```powershell
npm run dev
```
Open **http://localhost:5173** in your browser.
