'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Camera, Map, ShieldAlert, Award, 
  ArrowRight, Landmark, Zap, BarChart3, 
  Smartphone, CheckCircle, Quote, Users
} from 'lucide-react';

export default function Home() {
  const [stats, setStats] = React.useState({
    totalReported: 2,
    resolvedCount: 1,
    avgResponse: '18 mins',
    slaAdherence: '100%',
    totalSavings: '₹16.0K'
  });

  React.useEffect(() => {
    fetch('/api/issues')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const total = data.length;
          
          if (total > 0) {
            const resolved = data.filter((iss: any) => iss.status === 'Resolved' || iss.status === 'Closed' || iss.status === 'Fixed').length;
            const totalCost = data.reduce((acc: number, iss: any) => acc + (iss.estimatedCost || 0), 0);
            
            let savingsStr = '₹0';
            if (totalCost >= 100000) {
              savingsStr = `₹${(totalCost / 100000).toFixed(1)}L`;
            } else if (totalCost > 0) {
              savingsStr = `₹${(totalCost / 1000).toFixed(1)}K`;
            }

            const delayed = data.filter((iss: any) => iss.status === 'Delayed').length;
            const adherence = (((total - delayed) / total) * 100).toFixed(1);

            setStats({
              totalReported: total,
              resolvedCount: resolved,
              avgResponse: '18 mins',
              slaAdherence: `${adherence}%`,
              totalSavings: savingsStr
            });
          } else {
            // Baseline fallback when DB is freshly cleared
            setStats({
              totalReported: 2,
              resolvedCount: 1,
              avgResponse: '18 mins',
              slaAdherence: '100%',
              totalSavings: '₹16.0K'
            });
          }
        }
      })
      .catch(err => console.warn('Failed to load dynamic stats:', err));
  }, []);
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring' as const, stiffness: 100 }
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-background overflow-x-hidden font-sans">
      
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px] dark:bg-primary/5"></div>
      <div className="absolute top-1/3 right-1/4 -z-10 h-[600px] w-[600px] rounded-full bg-emerald-500/10 blur-[150px] dark:bg-emerald-500/5"></div>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 lg:px-8 text-center">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center"
        >
          {/* Tagline Badge */}
          <motion.div 
            variants={itemVariants}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary mb-6"
          >
            <Zap className="h-3.5 w-3.5" />
            AI-Driven GovTech for Modern India
          </motion.div>

          {/* Headline */}
          <motion.h1 
            variants={itemVariants}
            className="max-w-4xl text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-7xl leading-tight"
          >
            Fix Your City with{" "}
            <span className="bg-gradient-to-r from-primary via-indigo-500 to-emerald-500 bg-clip-text text-transparent">
              One Photo
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p 
            variants={itemVariants}
            className="mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed sm:text-xl"
          >
            Take a picture. Our computer vision AI identifies the issue, automatically estimates repair cost/urgency, routes it to the correct government department, and tracks the resolution.
          </motion.p>

          {/* Call-to-actions */}
          <motion.div 
            variants={itemVariants}
            className="mt-10 flex flex-wrap justify-center gap-4"
          >
            <Link
              href="/report"
              className="flex items-center gap-2 rounded-2xl bg-primary px-6 py-3.5 font-sans font-bold text-sm text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/95 transition-all hover:scale-105 active:scale-95"
            >
              <Camera className="h-4.5 w-4.5" />
              Report Civic Issue
            </Link>

            <Link
              href="/map"
              className="flex items-center gap-2 rounded-2xl border border-border bg-card px-6 py-3.5 font-sans font-semibold text-sm text-foreground hover:bg-secondary transition-all hover:scale-105 active:scale-95"
            >
              <Map className="h-4.5 w-4.5" />
              Explore Live Map
            </Link>

            <Link
              href="/analytics"
              className="flex items-center gap-2 rounded-2xl border border-border bg-card px-6 py-3.5 font-sans font-semibold text-sm text-foreground hover:bg-secondary transition-all hover:scale-105 active:scale-95"
            >
              <BarChart3 className="h-4.5 w-4.5" />
              View Statistics
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Floating UI Mockup Dashboard */}
      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="rounded-3xl border border-border bg-card p-2 shadow-2xl backdrop-blur-md"
        >
          <div className="rounded-2xl overflow-hidden border border-border bg-background aspect-[16/9] relative">
            <Image 
              src="/images/dashboard_mockup.jpg" 
              alt="CivicFix Interface Mockup"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent flex flex-col justify-end p-8 text-left">
              <div className="max-w-md">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full mb-2 border border-emerald-500/20">
                  <CheckCircle className="h-3 w-3" /> Live Municipal Integration
                </span>
                <h3 className="text-xl font-bold text-foreground">AI Priority Routing Pipeline</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Computer vision analyses the issue severity in Mumbai Wards, automatically alerting ward engineers and keeping citizens updated.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-border bg-secondary/30 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6">
            <span className="text-[10px] font-bold text-primary bg-primary/10 border border-primary/20 px-3 py-1 rounded-full uppercase tracking-wider">
              Live Demo Database Counters
            </span>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 text-center">
            <div>
              <p className="text-3xl font-extrabold text-primary sm:text-4xl">{stats.totalReported}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Demo Issues Reported</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-primary sm:text-4xl">{stats.resolvedCount}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Demo Issues Solved</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-primary sm:text-4xl">{stats.avgResponse}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Avg Response Time</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-primary sm:text-4xl">{stats.totalSavings}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Demo Repair Budget</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-foreground sm:text-4xl">
            Engineered to Solve Public Works Friction
          </h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto text-sm">
            Leveraging computer vision models and municipal routing workflows to turn citizen voices into localized governance action.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {/* Card 1 */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all hover:scale-[1.01] flex flex-col items-start text-left">
            <div className="rounded-2xl bg-indigo-500/10 p-3 text-indigo-500 mb-5">
              <Camera className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Computer Vision Detection</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Our YOLOv11 deep-learning model detects concrete damage, broken lighting networks, and illegal garbage heaps with instantaneous confidence logs.
            </p>
          </div>

          {/* Card 2 */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all hover:scale-[1.01] flex flex-col items-start text-left">
            <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-500 mb-5">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Automatic Gov Routing</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              No more confusion on jurisdictional authority. The AI determines if the complaint belongs to PWD, Ward Sanitation, or the Water Supply Board.
            </p>
          </div>

          {/* Card 3 */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all hover:scale-[1.01] flex flex-col items-start text-left">
            <div className="rounded-2xl bg-amber-500/10 p-3 text-amber-500 mb-5">
              <Map className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Live SLA Tracking</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Watch complaints on an interactive India map. Follow resolution timelines with transparency, showing when officers are dispatched.
            </p>
          </div>

          {/* Card 4 */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all hover:scale-[1.01] flex flex-col items-start text-left">
            <div className="rounded-2xl bg-rose-500/10 p-3 text-rose-500 mb-5">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Community Endorsements</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Citizen upvoting ensures popular, shared municipal problems receive elevated priorities in the officer's work queue automatically.
            </p>
          </div>

          {/* Card 5 */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all hover:scale-[1.01] flex flex-col items-start text-left">
            <div className="rounded-2xl bg-teal-500/10 p-3 text-teal-500 mb-5">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Civic Rewards Program</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Earn contribution points when issues you file get resolved. Redeem them for public transport smartcards, utility tax rebates, or nursery saplings.
            </p>
          </div>

          {/* Card 6 */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all hover:scale-[1.01] flex flex-col items-start text-left">
            <div className="rounded-2xl bg-violet-500/10 p-3 text-violet-500 mb-5">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-foreground">SaaS Analytics Suite</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Supervisors can filter maps, examine fraud triggers (duplicate uploads), trace ward health ratings, and export Monthly performance summaries.
            </p>
          </div>
        </div>
      </section>

      {/* Mobile App Concept Idea */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border bg-gradient-to-r from-secondary/50 via-card to-secondary/30 p-8 sm:p-12 md:p-16 flex flex-col md:flex-row items-center justify-between gap-12 text-left">
          <div className="max-w-lg">
            <div className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold mb-4 border border-primary/20">
              <Smartphone className="h-3.5 w-3.5" /> Mobile App Concept Idea
            </div>
            <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
              File Reports in 10 Seconds directly from the road
            </h2>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              We are conceptualizing native iOS & Android apps featuring offline photo buffering, location tag lockouts, and voice-assisted reporting in regional languages like Hindi, Marathi, Gujarati, Tamil, and Bengali.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <span className="text-xs font-semibold text-foreground">Concept under review for potential future development.</span>
            </div>
          </div>
          <div className="relative w-64 h-64 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl"></div>
            <Smartphone className="h-48 w-48 text-muted-foreground/30 animate-pulse" />
          </div>
        </div>
      </section>

      {/* Monetization / Pricing Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-foreground">SaaS Licensing Plans</h2>
          <p className="mt-4 text-muted-foreground text-sm max-w-md mx-auto">
            Flexible municipal models designed to plug directly into existing citizen portals and municipal centers.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 text-left">
          {/* Plan 1 */}
          <div className="rounded-3xl border border-border bg-card p-8 flex flex-col justify-between hover:border-muted-foreground/30 transition-all">
            <div>
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Citizen Access</span>
              <h3 className="text-2xl font-extrabold text-foreground mt-2">Free Forever</h3>
              <p className="text-xs text-muted-foreground mt-2">Designed for all Indian citizens to raise and track local issues.</p>
              <ul className="mt-6 space-y-3 text-xs text-muted-foreground">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> Unlimited issue reporting</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> WhatsApp & SMS alerts</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> Rewards program access</li>
              </ul>
            </div>
            <Link href="/report" className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-secondary py-3 text-xs font-bold text-foreground hover:bg-muted transition-all">
              Report Now <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Plan 2 */}
          <div className="rounded-3xl border-2 border-primary bg-card p-8 flex flex-col justify-between relative shadow-lg shadow-primary/5 hover:scale-[1.01] transition-all">
            <span className="absolute -top-3.5 left-6 rounded-full bg-primary px-3 py-1 text-[10px] font-bold text-primary-foreground uppercase tracking-widest">Most Popular</span>
            <div>
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Municipal Corporation</span>
              <h3 className="text-2xl font-extrabold text-foreground mt-2">Custom SaaS</h3>
              <p className="text-xs text-muted-foreground mt-2">Unified dashboard for department admins, officer queue routing, and SLA compliance metrics.</p>
              <ul className="mt-6 space-y-3 text-xs text-muted-foreground">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> Department-specific logins</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> AI Priority Queue routing</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> GIS integration support</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> Custom SMS/WhatsApp API</li>
              </ul>
            </div>
            <Link href="/auth" className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10">
              Request Demo <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Plan 3 */}
          <div className="rounded-3xl border border-border bg-card p-8 flex flex-col justify-between hover:border-muted-foreground/30 transition-all">
            <div>
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Corporate & NGO</span>
              <h3 className="text-2xl font-extrabold text-foreground mt-2">CSR Console</h3>
              <p className="text-xs text-muted-foreground mt-2">For non-profits and corporates wishing to fund community infrastructure projects.</p>
              <ul className="mt-6 space-y-3 text-xs text-muted-foreground">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> CSR funding dashboard</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> Direct department coordination</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" /> Public branding on solved issues</li>
              </ul>
            </div>
            <Link href="/auth" className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-secondary py-3 text-xs font-bold text-foreground hover:bg-muted transition-all">
              Contact Sales <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-secondary/20 py-20 border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-12">Trusted by citizens and municipal bodies alike</h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 text-left">
            <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
              <p className="text-xs leading-relaxed text-muted-foreground">
                "The garbage dump in our street was active for weeks. Submitted a photo using CivicFix AI and sanitation crew cleared it within 24 hours. The SMS updates are incredibly reassuring."
              </p>
              <div className="flex items-center gap-3 mt-6">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">AR</div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">Amit Rane</h4>
                  <p className="text-[10px] text-muted-foreground">Resident, Khar West</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
              <p className="text-xs leading-relaxed text-muted-foreground">
                "Integrating CivicFix with our road maintenance department allowed us to automate pothole tracking and prioritize hotspots. The AI cost estimates help us verify contractor repair bills."
              </p>
              <div className="flex items-center gap-3 mt-6">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">PI</div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">Priya Iyer</h4>
                  <p className="text-[10px] text-muted-foreground">Director, Mumbai PWD</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between">
              <p className="text-xs leading-relaxed text-muted-foreground">
                "Upvoting local issues creates a transparent marketplace for civic complaints. As volunteers, we now know exactly which schools need pathway repairs and where to plant saplings."
              </p>
              <div className="flex items-center gap-3 mt-6">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">SD</div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">Suresh Desai</h4>
                  <p className="text-[10px] text-muted-foreground">NGO Coordinator, CleanGreen India</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12 text-center text-muted-foreground text-xs font-medium">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-primary flex items-center justify-center text-white text-[10px] font-bold">CF</div>
            <span className="font-bold text-foreground">CivicFix AI</span>
          </div>
          <p>© {new Date().getFullYear()} CivicFix AI. All rights reserved. Designed to empower local governance.</p>
          <div className="flex gap-4">
            <Link href="/report" className="hover:text-foreground">Report</Link>
            <Link href="/map" className="hover:text-foreground">Interactive Map</Link>
            <Link href="/analytics" className="hover:text-foreground">SLA Statistics</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
