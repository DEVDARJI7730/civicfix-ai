# CivicFix AI - Smart Civic Infrastructure Portal

[![Live Demo](https://img.shields.brand/badge/demo-live-blueviolet?style=for-the-badge)](https://civicfix-ai-six.vercel.app/)

> An AI-powered citizen reporting and automated municipal routing engine built for modern Indian cities. 

### 🌐 Live Production Link
**Test the live website here:** [https://civicfix-ai-six.vercel.app/](https://civicfix-ai-six.vercel.app/)

---

## 🚀 Key Features

*   **Gemini AI Visual Verification & Auto-Approval**
    *   Verifies uploaded citizen photos. Rejects arbitrary images (selfies, hands, rooms) with warnings.
    *   Bypasses validation modal and auto-approves real municipal issues (Potholes, Garbage, Streetlights, Water logging, Sewage, Water leakage) instantly.
*   **Anti-Spam Whitelist Protection**
    *   Enforces a strict allowed email domain filter (Gmail, Yahoo, Outlook, Zoho, Protonmail, GMX, AOL, and official `.gov.in`/`.edu.in` suffixes) to block all temporary/disposable email address generators.
*   **Registration Verification (OTP)**
    *   Requires a 4-digit code dispatched to the citizen's Gmail inbox to complete account registration securely.
*   **Automated Email Ticket Alerts**
    *   Dispatches styled dark-themed HTML confirmations (Ticket ID, Category, Severity, Ward, and Department) directly to the reporter's email inbox immediately after registering a complaint.
*   **Interactive Profile Details Modal**
    *   Enables clicking on the navigation profile capsule to view active details (Avatar, Name, Email, points balance, and a list of earned achievement badges).
*   **Performance & Accessibility Optimizations**
    *   Largest Contentful Paint (LCP) preloaded for above-the-fold hero mockup images using Next.js `<Image priority>`.
    *   Full screen-reader compatibility with active ARIA labels on all custom buttons.

---

## 🛠️ Technology Stack

*   **Frontend**: React (Next.js 15 App Router), Custom Glassmorphism UI tokens, Framer Motion
*   **Backend**: Next.js Serverless API routes
*   **Database**: MongoDB Atlas
*   **Integrations**: Nodemailer (SSL/TLS SMTP Mail Transport) & Twilio SMS

---

## ⚙️ Environment Configuration (`.env.local`)

To run this project locally, create a `.env.local` file in the root directory and configure these variables:

```bash
# MongoDB Database URI
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/civicfix?authSource=admin

# Google OAuth Client Credentials
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# SMTP Email Configuration (Nodemailer Gmail SMTP)
SMTP_USER=darjidev2504@gmail.com
SMTP_PASS=your-google-app-password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465

# Twilio SMS API Configuration (Optional: for real SMS gateways)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

---

## 💻 Local Setup & Run

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Run development server**:
    ```bash
    npm run dev
    ```

3.  **Build production package**:
    ```bash
    npm run build
    ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
