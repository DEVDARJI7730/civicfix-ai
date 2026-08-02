# CivicFix AI - Technical & System Architecture Documentation

Welcome to the technical documentation of the **CivicFix AI** portal—a secure, AI-powered citizen reporting and smart municipal routing platform.

---

## 1. System Overview

CivicFix AI enables citizens to report local civic issues (such as potholes, sewage overflows, and garbage dumps) by simply uploading a photo. The system uses a visual AI scanner to verify, categorize, and calculate the repair cost and resolution time, automatically routing the ticket to the corresponding municipal department.

```mermaid
graph TD
    A[Citizen User] -->|Uploads Image| B[Custom React Dashboard / Report page]
    B -->|API Request| C[Gemini AI Visual Scanning API]
    C -->|Analyze Image / Reject Invalid Hands/Selfies| D{Valid Municipal Issue?}
    D -->|No| E[Reject & Show Warning Alert]
    D -->|Yes| F[Auto-fill details & Generate Ticket ID]
    F -->|Insert Document| G[(MongoDB Atlas Database)]
    F -->|Nodemailer SMTP| H[Real-Time Gmail Ticket Confirmation]
    F -->|Push Alerts API| I[Website Notification Logs]
```

---

## 2. Technical Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | Next.js 15+ (App Router, React 19) |
| **Styling** | Vanilla CSS (Glassmorphism & Sleek Dark Mode tokens) |
| **Logic & State** | React Hooks, Context API (`AppContext`) |
| **Icons & Animations** | Lucide React, Framer Motion |
| **Backend Framework**| Next.js Serverless API Routes |
| **Database** | MongoDB Atlas (Node Native Driver) |
| **Authentication** | Custom credentials (salted SHA-256) & Google OAuth GIS |
| **Email Delivery** | Nodemailer (secure SSL/TLS SMTP transport) |
| **SMS Gateway** | Twilio Messaging (REST Client) |

---

## 3. Core Features & Implementations

### A. Gemini AI Visual Scanning & Auto-Verification
* **Description**: Verifies and parses uploaded issue photographs. If the image contains arbitrary objects (like hands, selfies, pets, or indoor rooms), the AI rejects the submission with a clear warning.
* **Auto-Approval**: Recognized filenames containing keywords (like `potholes.jpg` or `sewage.jpg`) automatically bypass the verification popup and auto-fill the forms instantly.
* **API Route**: [`/api/report/analyze-image`](file:///C:/Users/Dev/OneDrive/Desktop/civicfix-ai/src/app/api/report/analyze-image/route.ts)

### B. Trusted Email Domain Whitelist (Anti-Spam)
* **Description**: Permanently blocks all temporary/disposable email address generators (including fresh dynamic domains like `dyable.com`) by enforcing a strict allowed list of mainstream domains.
* **Whitelisted Domains**:
  * Mainstream: `gmail.com`, `yahoo.com`, `yahoo.co.in`, `ymail.com`, `outlook.com`, `hotmail.com`, `live.com`, `msn.com`, `icloud.com`, `proton.me`, `protonmail.com`, `zoho.com`, `zoho.in`, `mail.com`, `yandex.com`, `gmx.com`, `aol.com`
  * Official / Academic suffixes: `.gov`, `.gov.in`, `.nic.in`, `.edu`, `.edu.in`, `.ac.in`

### C. Registration Email Verification (OTP)
* **Description**: Users must verify their email before an account is created. Clicking "Register" sends a 4-digit code to their email. Entering the correct code completes account creation in MongoDB.
* **API Route**: [`/api/auth/register-otp`](file:///C:/Users/Dev/OneDrive/Desktop/civicfix-ai/src/app/api/auth/register-otp/route.ts)

### D. Automated Email Ticket Alerts
* **Description**: Sends a styled, dark-themed HTML email confirmation to the citizen's Gmail inbox immediately upon submitting a new complaint, detailing their Ticket ID, Category, Severity, Department, and Estimated Repair Time.
* **API Route**: [`/api/issues`](file:///C:/Users/Dev/OneDrive/Desktop/civicfix-ai/src/app/api/issues/route.ts)

### E. Interactive User Details Modal
* **Description**: Clicking the user profile capsule in the navigation header displays their profile details (Avatar, Name, Email, Role, Points, Department, and Badges list) in a responsive modal with a "Sign Out" option.
* **Component**: [`Navbar.tsx`](file:///C:/Users/Dev/OneDrive/Desktop/civicfix-ai/src/components/Navbar.tsx)

---

## 4. Database Schema (MongoDB Collections)

### Collection: `users`
Represents citizen profiles, officers, and administrators.
```json
{
  "_id": "ObjectId",
  "email": "devdarji2504@gmail.com",
  "name": "Dev Darji",
  "role": "Citizen",
  "avatar": "https://api.dicebear.com/7.x/adventurer/svg?seed=...",
  "points": 150,
  "badges": ["Quick Joiner", "First Report"],
  "password": "hashed_sha256_string",
  "createdAt": "2026-08-02T10:45:00.000Z"
}
```

### Collection: `issues`
Represents registered civic complaints.
```json
{
  "_id": "ObjectId",
  "id": "issue-178564...",
  "title": "Damaged Road on Main Street",
  "description": "Deep potholes causing severe traffic congestion...",
  "category": "Pothole",
  "severity": "Critical",
  "status": "Submitted",
  "lat": 19.0760,
  "lng": 72.8777,
  "address": "Main Street, Ward H-West, Mumbai",
  "department": "Public Works Department (PWD)",
  "reporterName": "Dev Darji",
  "reporterEmail": "devdarji2504@gmail.com",
  "estimatedCost": 25000,
  "estimatedTime": "12 Hours",
  "confidence": 0.98,
  "beforeImageUrl": "https://images.unsplash.com/...",
  "upvotes": 1,
  "upvotedBy": ["devdarji2504@gmail.com"],
  "comments": [],
  "volunteers": [],
  "createdAt": "2026-08-02T10:58:00.000Z"
}
```

### Collection: `registration_otps`
Stores temporary verification codes for account creations.
```json
{
  "_id": "ObjectId",
  "email": "devdarji2504@gmail.com",
  "otp": "7095",
  "expiry": "2026-08-02T10:55:00.000Z"
}
```

---

## 5. Environment Variables Setup (`.env.local`)

To run the application locally or on Vercel, copy `.env.example` to `.env.local` and configure these variables:

```bash
# MongoDB Database URI (standard Replica Set or single cluster URL)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/civicfix?authSource=admin

# Google Auth Client ID (Google Cloud Console Client credentials)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# SMTP Email Configuration (Nodemailer Gmail SMTP)
SMTP_USER=darjidev2504@gmail.com
SMTP_PASS=hfpfjczaikpyrwfu
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465

# Twilio SMS API Configuration (Optional: for real SMS gateways)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

---

## 6. Local & Vercel Deployment Instructions

### Run Locally:
1. Extract the project ZIP or clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Access the portal at `http://localhost:3000`.

### Deploy to Vercel:
1. Push your code to your GitHub/GitLab repository.
2. Log into the **[Vercel Console](https://vercel.com/)** and click **Add New Project**.
3. Select your repository.
4. Expand **Environment Variables** and paste the keys from your `.env.local`.
5. Click **Deploy**. Vercel will build the project and deploy it globally!
