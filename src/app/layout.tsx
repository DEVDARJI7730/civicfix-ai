import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { AppContextProvider } from "../context/AppContext";
import Navbar from "../components/Navbar";
import RoleSwitcher from "../components/RoleSwitcher";
import CivicBot from "../components/CivicBot";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "CivicFix AI - AI Civic Infrastructure Reporting & Resolution Management",
  description: "Report potholes, broken streetlights, waste dumping, and sewage overflow in 30 seconds. AI automatically categorizes, estimates cost/time, and routes to correct municipal departments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} dark h-full antialiased`}
      style={{ colorScheme: 'dark' }}
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground transition-colors duration-300">
        <AppContextProvider>
          <Navbar />
          <main className="flex-1 flex flex-col">
            {children}
          </main>
          <CivicBot />
          <RoleSwitcher />
        </AppContextProvider>
      </body>
    </html>
  );
}
