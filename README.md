# DentalDesk: Apple Multi Speciality Dental Clinic Portal

A production-minded, responsive clinic website and appointment management system designed for **Apple Multi Speciality Dental Clinic**, located in **MVP Colony, Visakhapatnam, Andhra Pradesh, India**.

---

## 1. Business Context & Objective

The prospect tracker identified several digital gaps for the clinic:
- **No official clinic website** or verified digital presence in MVP Colony.
- **No online appointment-request portal**, resulting in potential patient friction.
- **Doctor credentials and treatment procedures** (implants, root canal, laser dentistry) were not readily accessible online.
- **Front-desk workload:** The clinic may spend excessive reception time repeatedly answering routine inquiries regarding consultation fees, slot availability, and timings.

> **Important Disclosure:** The routine-inquiry workload is an **unverified hypothesis** formulated during discovery. This solution does not claim that the clinic has confirmed this problem, that calls are actively being missed, or that any specific financial outcome is guaranteed. The ₹12,000 project proposal is an estimate for an MVP system.

---

## 2. System Architecture & Tech Stack

```
   [ Patient / Public Web Visitor ]
                 |
                 v
   +---------------------------------------+
   |   React 19 + TypeScript + Vite SPA    |
   |   (Tailwind CSS, Plus Jakarta Sans)   |
   |   - English / Telugu Bilingual UI     |
   |   - Strict Input Sanitization         |
   |   - Idempotent Request Submission     |
   +---------------------------------------+
        |                             |
        | Public Read / Request Create | Staff Auth & Management
        v                             v
   +---------------------------------------+
   |    Cloud Firestore & Firebase Auth    |
   |  (Hardened ABAC Rules / 8 Pillars)    |
   |  - PII Isolation                      |
   |  - Zero Public Read on Appointments   |
   |  - Server Timestamp Invariance        |
   +---------------------------------------+
        |
        v
   [ Resilient Offline / LocalStorage Cache ]
   (Ensures zero-downtime demonstration & fallback)
```

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons.
- **Database:** Cloud Firestore with intermediate representation (`firebase-blueprint.json`).
- **Authentication:** Firebase Authentication with Role-Based Access Control (`admin`, `receptionist`, `doctor`).
- **Security:** `firestore.rules` adhering to the 8 Pillars of hardened Firestore rules.
- **Localization:** Clean structured i18n supporting **English** and **Telugu (తెలుగు)**.
- **Hosting:** Firebase Hosting with single-page app rewrite configuration (`firebase.json`).

---

## 3. Directory Structure

```
├── .env.example                     # Environment variables template
├── .firebaserc                      # Firebase project alias configuration
├── .github/workflows/
│   └── firebase-hosting.yml         # Automated GitHub Actions deployment
├── firebase-blueprint.json          # Intermediate Representation (IR) schema
├── firestore.rules                  # Hardened 8-pillar security rules
├── firestore.indexes.json           # Composite database indexes
├── firebase.json                    # Hosting and emulator configuration
├── security_spec.md                 # Security invariants & Dirty Dozen attack vectors
├── tests/
│   └── firestore.rules.test.ts      # Automated unit tests for rules & dirty dozen
├── src/
│   ├── types/index.ts               # Core TypeScript models & schemas
│   ├── firebase/
│   │   ├── config.ts                # Firebase SDK client & error handler
│   │   ├── db.ts                    # Typed database operations with dual offline fallback
│   │   └── seedData.ts              # Verified MVP Colony clinic data & sample records
│   ├── i18n/
│   │   └── translations.ts          # English & Telugu localization dictionaries
│   ├── context/
│   │   ├── AuthContext.tsx          # Staff session, RBAC, and demo reviewer logins
│   │   └── ClinicDataContext.tsx    # Live clinic profile, services, and language state
│   ├── components/
│   │   ├── public/
│   │   │   ├── Header.tsx           # Bilingual navbar with emergency call & WhatsApp
│   │   │   ├── Hero.tsx             # Clinical hero, fee advisory note, trust pillars
│   │   │   ├── About.tsx            # Autoclave sterilization, gentle dentistry, location
│   │   │   ├── Doctors.tsx          # Approved specialist profiles & credential notes
│   │   │   ├── Services.tsx         # Categorized treatments with duration estimates
│   │   │   ├── Faq.tsx              # Searchable routine inquiry answers (Fees, Timings)
│   │   │   ├── ContactSection.tsx   # Interactive MVP Colony map, hours, emergency care
│   │   │   ├── AppointmentModal.tsx # Validated appointment request form
│   │   │   ├── PrivacyPolicyModal.tsx# Patient data protection notice
│   │   │   └── Footer.tsx           # Compliance footnotes and disclaimers
│   │   └── dashboard/
│   │       ├── StaffDashboard.tsx   # Protected coordinator portal with search & filters
│   │       ├── AppointmentDetailModal.tsx # Lifecycle state machine & WhatsApp confirmation
│   │       ├── ClinicConfigManager.tsx    # Admin configuration editor for fees & doctors
│   │       ├── AnalyticsOverview.tsx      # Workload metrics & live security audit runner
│   │       └── StaffLoginModal.tsx        # Secure staff authentication modal
│   ├── App.tsx                      # Root component & view router
│   ├── main.tsx                     # React DOM entry point
│   └── index.css                    # Tailwind CSS imports & global styles
└── index.html                       # HTML5 shell with verified SEO metadata
```

---

## 4. Local Setup & Firebase Deployment

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- Firebase CLI (`npm install -g firebase-tools`)

### Step 1: Install Dependencies & Run Locally
```bash
npm install
npm run dev
```
The application will launch at `http://localhost:3000`.

### Step 2: Configure Live Firebase Project (Optional / Production)
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a project named `dentaldesk-apple-dental` (or choose your preferred project ID).
3. Under **Build > Firestore Database**, click **Create Database** and select region `asia-south1` (Mumbai) for optimal latency in Andhra Pradesh.
4. Under **Build > Authentication**, enable **Google** and/or **Email/Password** sign-in providers.
5. In **Project Settings > General > Your apps**, register a Web App, copy `.env.example` to `.env`, and fill in your `VITE_FIREBASE_*` and clinic contact variables. For automated deployments on push to `main`, add the same `VITE_*` variables plus `FIREBASE_SERVICE_ACCOUNT` in **GitHub Repository Settings > Secrets and variables > Actions**.

### Step 3: Run the Firebase Local Emulator Suite
```bash
firebase emulators:start
```
Emulators will be accessible at:
- Firestore: `http://localhost:8080`
- Auth: `http://localhost:9099`
- Emulator UI: `http://localhost:4000`

### Step 4: Deploy Rules & Hosting
```bash
# Deploy hardened Firestore security rules
firebase deploy --only firestore:rules

# Build and deploy frontend to Firebase Hosting
npm run build
firebase deploy --only hosting
```

---

## 5. Security Architecture & Threat Model

The Firestore security rules in `firestore.rules` adhere to the **8 Pillars of Hardened Security**:

1. **Default-Deny Catch-All:** The very first rule denies all reads/writes unless explicitly whitelisted.
2. **Zero Public Access to Patient Records:** `/appointmentRequests/*` strictly forbids public `read`, `list`, or `delete`. Only active authenticated staff can read patient requests.
3. **Public Create Guards:** The public can only `create` appointment requests. Fields are strictly validated:
   - Initial status must be `'pending'`.
   - `createdAt` must equal the immutable server timestamp `request.time`.
   - Patient name, 10-digit phone number, and future date patterns are enforced with regex guards.
   - Shadow fields and privilege injections (`isAdmin: true`, etc.) are rejected with `data.keys().hasOnly()`.
4. **Action-Based Staff Updates:** Only active staff can alter request states. Once marked `completed` (terminal state), requests cannot be modified except by an administrator.
5. **Privilege Escalation Prevention:** Users cannot edit their own `/staff/{uid}` document to promote themselves to `admin`.
6. **Immortal Fields:** Key fields such as `createdAt` and `patientName` are immutable after creation.

Run the test suite in `tests/firestore.rules.test.ts` or click **"Execute Security Simulation"** in the Staff Dashboard to verify that all 12 "Dirty Dozen" attack payloads are blocked with `PERMISSION_DENIED`.

---

## 6. Clinic Content Approval Checklist

Before presenting or launching for Apple Multi Speciality Dental Clinic, verify the following with the clinic director:

- [ ] **Doctor Credentials & Registration:** Verify official names, degrees (BDS, MDS), and Andhra Pradesh Dental Council registration numbers.
- [ ] **Consultation Fee Policy:** Confirm whether the ₹300 guidance fee matches actual chairside rates or if special diagnostic fees apply.
- [ ] **Operating Timings:** Confirm whether morning (10 AM – 1:30 PM) and evening (5 PM – 9 PM) timings match the clinic's exact schedule.
- [ ] **Official Telephone Numbers:** Configure `VITE_CLINIC_PHONE` and `VITE_CLINIC_WHATSAPP` with the clinic's registered reception and WhatsApp Business numbers.
- [ ] **WhatsApp Number:** Provide the dedicated reception smartphone number configured with WhatsApp Business.
- [ ] **Physical Address Landmark:** Confirm whether "Shop No. 4 & 5, Near Shivaji Park Junction, MVP Double Road" is accurate.
- [ ] **Treatment Catalog:** Review whether soft-tissue laser dentistry and clear aligner services are provided on-site or via visiting consultants.

---

## 7. Staff Operating Guide (Front-Desk Coordinator)

1. **Accessing the Portal:**
   - Click **"Staff Access"** in the top bar or footer.
   - Sign in using your clinic email, or click the **Front-Desk Coordinator** quick-access profile.
2. **Reviewing Incoming Requests:**
   - The **Appointment Requests** tab shows all submissions sorted by date.
   - Filter by `Pending` to view new patients awaiting confirmation.
3. **Contacting the Patient:**
   - Click the **Call** icon to dial the patient immediately.
   - Or click **WhatsApp** to open a pre-formatted message:
     *"Hello [Name], this is Apple Dental Clinic regarding your appointment request for [Date]..."*
4. **Updating the Status:**
   - Click **Manage** on the request row.
   - Select the assigned dental surgeon (e.g. Dr. Suresh or Dr. Ananya).
   - Enter the confirmed chair time (e.g. `11:30 AM`).
   - Change the status from `Pending` to `Confirmed`.
   - Add internal notes (e.g. *"Spoke to patient; booked for evaluation"*).
   - Click **Save Status & Notes**.

---

## 8. Feature Implementation Status

| Feature | Status | Notes |
|---|---|---|
| Responsive Clinic Website | **Implemented** | Mobile-first, accessible, clinical aesthetic |
| Bilingual (English & Telugu) | **Implemented** | Instant switcher without page reload |
| Doctor Profiles & Qualifications | **Implemented** | With formal clinic approval disclaimers |
| Treatment Catalog & FAQ Accordion | **Implemented** | Answers fees, timings, and procedures |
| Online Appointment Request | **Implemented** | Client validation + Idempotency guards |
| Distinction from Confirmed Booking | **Implemented** | Prominently stated across form & success |
| Staff Dashboard & Search | **Implemented** | Filter by status, date, search by name/phone |
| Role-Based Access Control | **Implemented** | Admin vs Receptionist permissions |
| Editable Clinic Notices & Doctors | **Implemented** | Admin-restricted config manager |
| Hardened Firestore Rules | **Implemented** | Zero-trust ABAC, PII isolation |
| Live Security Simulation Runner | **Implemented** | Runs 12 Dirty Dozen test payloads live |
| Click-to-Call & Click-to-WhatsApp | **Implemented** | Pre-fills request ID and confirmation text |
| Automated Paid SMS / Twilio Gateway | **Intentionally Deferred** | Kept free-tier compliant via WhatsApp |
| Complex Inpatient EHR / Billing | **Intentionally Deferred** | Outside MVP scope to keep within ₹12k budget |

---

## 9. Security & GitHub Secret Hygiene (Zero Secrets in Git)

To guarantee that **no private or sensitive data** is ever leaked into your GitHub repository:

1. **Strict `.gitignore` Enforcement:**
   - All `.env`, `.env.local`, `.env.*.local` files are ignored and will never be staged or committed.
   - Any service account keys (`*serviceAccount*.json`, `*credentials*.json`, `google-services.json`) are ignored.
   - Firebase debug logs and local caches (`.firebase/`, `*-debug.log*`) are ignored.

2. **Decoupled Environment Variables:**
   - The application dynamically reads configuration from `import.meta.env.VITE_FIREBASE_*`.
   - Only the template `.env.example` (containing empty/placeholder strings) is tracked in Git.

3. **How to Setup Locally Without Risking Leaks:**
   ```bash
   # 1. Copy the example template into an untracked local file
   cp .env.example .env

   # 2. Add your actual Firebase keys into .env
   # Your .env file is ignored by git and will NEVER be pushed to GitHub.
   ```

4. **Sanity Check Before Pushing to GitHub:**
   Run:
   ```bash
   git status
   ```
   Verify that `.env` does not appear in the staged or untracked changes list. If you see `.env` in git status, ensure `.gitignore` contains `.env*` and `!.env.example`.

