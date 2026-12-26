# CivicFix AI

CivicFix AI is a prototype for reporting local infrastructure problems. Residents can submit a photo and location, track a report on a dashboard and view issues on a map. The officer view demonstrates how a municipal team could handle reports.

[View the demo](https://civicfix-ai-six.vercel.app/) · [Report a bug](https://github.com/DEVDARJI7730/civicfix-ai/issues)

> **Use test data only.** If email or SMS delivery fails, the registration or phone verification route can return a simulated code to the browser. Treat this as a demo until these fallbacks are disabled outside local development. Avoid real resident details, private photos and home addresses.

## Run locally

Use Node.js 22 LTS, npm, and a running MongoDB server or an isolated Atlas database. The project uses Next.js 16.2.12, React 19 and TypeScript.

```sh
git clone https://github.com/DEVDARJI7730/civicfix-ai.git
cd civicfix-ai
npm ci
```

Copy [.env.example](.env.example) to `.env.local` in the project root. Skip the copy if you already have local settings.

**Windows PowerShell**

```powershell
Copy-Item .env.example .env.local
```

**macOS or Linux**

```sh
cp .env.example .env.local
```

The example uses a local MongoDB database named `civicfix_demo`. For Atlas, replace `MONGODB_URI` with a connection string that includes your test database name. Keep credentials in the ignored `.env.local` file. Restart the development server after changing settings.

```sh
npm run dev
```

Open [localhost:3000](http://localhost:3000). Check [the issues endpoint](http://localhost:3000/api/issues) to verify database access. An empty array is expected for a new database. If it returns an error, check that MongoDB is running and the connection string points to a reachable database.

## Choose which services to connect

| Feature | Variables | Behavior |
| --- | --- | --- |
| Image analysis | `GEMINI_API_KEY` | With a key, the app can send uploaded images to Gemini. Without one, it uses filename keywords or an interactive simulation. A simulated approval does not verify image contents. |
| Google sign-in | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Use a web client ID configured for your local origin. This value is public. |
| Registration and ticket emails | `SMTP_USER`, `SMTP_PASS`, `SMTP_HOST`, `SMTP_PORT` | Configure a test mailbox to check delivery. The sample uses Gmail SMTP on port 465. |
| Phone verification | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | Configure Twilio only when testing SMS delivery. |

## Check a change

1. Start with a fresh test database and blank optional credentials. Open the report page and try a sample image named `pothole.jpg` to exercise the filename fallback.
2. Submit a test report with a fictional location. Check that the new entry appears in the issues endpoint and persists after a refresh.
3. Run `npm run lint` and `npm run build` before proposing a change. Record any failures and the steps needed to reproduce them.

## Where to look in the code

- [Report page](src/app/report/page.tsx) and [image analysis](src/app/api/report/analyze-image/route.ts) handle the photo workflow.
- [Issues API](src/app/api/issues/route.ts) reads and writes reports through the [MongoDB connection](src/lib/db.ts).
- [Registration email](src/app/api/auth/register-otp/route.ts) and [phone verification](src/app/api/auth/phone-otp/route.ts) handle verification codes.

When reporting a bug, include the page, steps, expected result and actual result. Remove credentials, codes and personal details from logs and screenshots.

## License

CivicFix AI is available under the [MIT License](LICENSE). Copyright © 2026 Dev Darji.
