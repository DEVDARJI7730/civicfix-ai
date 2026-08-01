'use client';

import React, { useState } from 'react';
import { useApp, Issue } from '../../context/AppContext';
import { 
  ShieldCheck, AlertTriangle, Users, Landmark, 
  MapPin, CheckCircle, Send, Award, BellRing, Info, Trash2
} from 'lucide-react';

export default function AdminPanel() {
  const { issues, notifications, activeRole, reportIssue } = useApp();

  const [announcement, setAnnouncement] = useState('');
  const [announcementCategory, setAnnouncementCategory] = useState('Urgent Alert');
  const [successMsg, setSuccessMsg] = useState('');

  // Fraud / Duplicate detection rules:
  // 1. Suspected duplicates: Geolocation distance matching (tickets near each other)
  // 2. Low confidence detections (YOLOv11 CV confidence score < 90%)
  const lowConfidenceIssues = issues.filter(iss => iss.confidence < 0.90);
  
  // Suspected duplicates: Find issues in same category and ward reported closely
  const duplicateFlags = issues.filter((iss, idx) => {
    return issues.some((other, oIdx) => {
      return idx !== oIdx && 
             other.category === iss.category && 
             other.ward === iss.ward && 
             Math.abs(other.lat - iss.lat) < 0.005;
    });
  });

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcement) return;

    // Simulate sending broadcast out to WhatsApp/SMS loops
    setSuccessMsg(`Broadcast successfully sent to 14,240 citizens in Ward H-West!`);
    setAnnouncement('');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 font-sans text-left">
      
      {/* Page Title */}
      <div className="mb-8">
        <h2 className="text-2xl font-extrabold text-foreground">Super Admin & Fraud Operations Center</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Monitor city-wide SLA indicators, inspect fraud/duplicate flags, and broadcast municipal updates.
        </p>
      </div>

      {/* SLA Metrics grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 mb-8">
        <div className="rounded-3xl border border-border bg-card p-5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase block">Active Cities</span>
          <span className="text-2xl font-extrabold text-foreground mt-1">4 Cities</span>
          <span className="text-[9px] text-muted-foreground block font-semibold">Mumbai, Delhi, Pune, Blr</span>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase block">SLA Compliance</span>
          <span className="text-2xl font-extrabold text-emerald-500 mt-1">92.4%</span>
          <span className="text-[9px] text-muted-foreground block font-semibold">Monsoon Target: 90%</span>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase block">Staff Officers</span>
          <span className="text-2xl font-extrabold text-primary mt-1">28 Officers</span>
          <span className="text-[9px] text-muted-foreground block font-semibold">Active Wards: 18</span>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase block">Avg Close Time</span>
          <span className="text-2xl font-extrabold text-foreground mt-1">18.2 Hours</span>
          <span className="text-[9px] text-muted-foreground block font-semibold">Target SLA: 24 Hours</span>
        </div>
      </div>

      {/* Live Smart City IoT Sensor Grid (Extra Feature) */}
      <div className="rounded-3xl border border-border bg-card p-6 mb-8 text-left relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-primary/5 blur-2xl"></div>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-border/50 pb-3">
          <div>
            <h3 className="text-sm font-extrabold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Live Smart City IoT Sensor Grid
            </h3>
            <p className="text-[10.5px] text-muted-foreground mt-0.5">
              Real-time telemetry from municipal hardware. Defective sensors trigger automated tickets using predictive failure models.
            </p>
          </div>
          <span className="text-[9px] font-bold bg-primary/10 border border-primary/20 text-primary px-2.5 py-1 rounded-full uppercase shrink-0 self-start sm:self-center">
            4 Telemetry Nodes Connected
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Node 1: Water Pipe Leak */}
          <div className="rounded-2xl border border-border bg-secondary/20 p-4 flex flex-col justify-between h-36">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono text-muted-foreground uppercase">PIPE-SR-809</span>
                <span className="inline-flex h-2 w-2 rounded-full bg-rose-500 animate-pulse"></span>
              </div>
              <h4 className="text-xs font-bold text-foreground mt-1.5">Water Main Pressure</h4>
              <p className="text-[10px] text-rose-500 font-bold mt-1">1.2 Bar (Pressure Drop Leak)</p>
            </div>
            <button
              onClick={() => {
                reportIssue({
                  title: 'IoT Telemetry: Water Main Pipeline Leak Detected',
                  description: 'Water Pressure Drop Sensor #SR-809 detected a sudden 60% loss in psi on the primary line, indicating a major underground main burst.',
                  category: 'Sewage Overflow',
                  severity: 'Critical',
                  estimatedCost: 35000,
                  estimatedTime: '8 Hours',
                  department: 'Water Supply & Sewerage Board',
                  confidence: 0.98,
                  beforeImageUrl: 'https://images.unsplash.com/photo-1542060748-10c28b629f6f?auto=format&fit=crop&q=80&w=400',
                  address: 'VIP Road, Vesu, Surat',
                  ward: 'Vesu Sector',
                  city: 'Surat',
                  lat: 21.1702,
                  lng: 72.8311
                });
                alert('Automated Ticket generated for Vesu, Surat water leak!');
              }}
              className="mt-3 w-full rounded-xl bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500/20 text-[10px] font-bold text-rose-500 py-1.5 transition-all text-center"
            >
              Auto-File Ticket
            </button>
          </div>

          {/* Node 2: Road Quality Vibration */}
          <div className="rounded-2xl border border-border bg-secondary/20 p-4 flex flex-col justify-between h-36">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono text-muted-foreground uppercase">VIBE-AH-104</span>
                <span className="inline-flex h-2 w-2 rounded-full bg-amber-500 animate-pulse"></span>
              </div>
              <h4 className="text-xs font-bold text-foreground mt-1.5">Road Surface Defect</h4>
              <p className="text-[10px] text-amber-500 font-bold mt-1">1.8G (Severe Pothole Pattern)</p>
            </div>
            <button
              onClick={() => {
                reportIssue({
                  title: 'IoT Telemetry: Pothole Defect Detected',
                  description: 'Accelerometric Road Sensor #AH-104 registered multiple 1.8G vertical impacts on public transport routes, indicating new pothole failures.',
                  category: 'Pothole',
                  severity: 'High',
                  estimatedCost: 12000,
                  estimatedTime: '24 Hours',
                  department: 'Public Works Department (PWD)',
                  confidence: 0.94,
                  beforeImageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400',
                  address: 'C.G. Road, Navrangpura, Ahmedabad',
                  ward: 'Navrangpura Ward',
                  city: 'Ahmedabad',
                  lat: 23.0225,
                  lng: 72.5714
                });
                alert('Automated Ticket generated for Navrangpura, Ahmedabad pothole!');
              }}
              className="mt-3 w-full rounded-xl bg-amber-500/10 border border-amber-500/25 hover:bg-amber-500/20 text-[10px] font-bold text-amber-500 py-1.5 transition-all text-center"
            >
              Auto-File Ticket
            </button>
          </div>

          {/* Node 3: Smart Lighting */}
          <div className="rounded-2xl border border-border bg-secondary/20 p-4 flex flex-col justify-between h-36">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono text-muted-foreground uppercase">LIGHT-JM-501</span>
                <span className="inline-flex h-2 w-2 rounded-full bg-orange-500 animate-pulse"></span>
              </div>
              <h4 className="text-xs font-bold text-foreground mt-1.5">Streetlight Grid</h4>
              <p className="text-[10px] text-orange-500 font-bold mt-1">0% Lux (Grid Failure)</p>
            </div>
            <button
              onClick={() => {
                reportIssue({
                  title: 'IoT Telemetry: Streetlight Grid Failure',
                  description: 'Smart Grid Monitor #JM-501 detected a complete circuit power loss on Ranjit Nagar lanes, causing local dark pathways and public hazard.',
                  category: 'Broken Streetlight',
                  severity: 'Medium',
                  estimatedCost: 4500,
                  estimatedTime: '48 Hours',
                  department: 'Power & Electricity Board',
                  confidence: 0.96,
                  beforeImageUrl: 'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&q=80&w=400',
                  address: 'Ranjit Nagar, Jamnagar',
                  ward: 'Ranjit Nagar Ward',
                  city: 'Jamnagar',
                  lat: 22.4707,
                  lng: 70.0577
                });
                alert('Automated Ticket generated for Ranjit Nagar, Jamnagar streetlight!');
              }}
              className="mt-3 w-full rounded-xl bg-orange-500/10 border border-orange-500/25 hover:bg-orange-500/20 text-[10px] font-bold text-orange-500 py-1.5 transition-all text-center"
            >
              Auto-File Ticket
            </button>
          </div>

          {/* Node 4: Air Quality Index */}
          <div className="rounded-2xl border border-border bg-secondary/20 p-4 flex flex-col justify-between h-36">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono text-muted-foreground uppercase">AQI-VD-302</span>
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
              </div>
              <h4 className="text-xs font-bold text-foreground mt-1.5">Air Quality Index</h4>
              <p className="text-[10px] text-emerald-500 font-bold mt-1">42 AQI (Clean Air)</p>
            </div>
            <div className="mt-3 w-full rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-500 py-1.5 text-center font-mono uppercase">
              Operational
            </div>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        
        {/* Left Side: Fraud Detection & Duplicates (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Geolocation Duplicity alert list */}
          <div className="rounded-3xl border border-border bg-card p-5">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5 mb-2">
              <AlertTriangle className="h-4.5 w-4.5 text-amber-500" />
              Suspected Geolocation Duplicity Flags
            </h3>
            <p className="text-[10.5px] text-muted-foreground mb-4 leading-normal">
              AI scanned the coordinates of complaints. The following tickets share near-identical geolocations (within 50 meters) and categories, indicating duplicate reports.
            </p>

            <div className="space-y-3">
              {duplicateFlags.map(issue => (
                <div key={issue.id} className="rounded-2xl border border-border bg-secondary/20 p-3 flex gap-3 text-xs leading-normal">
                  <div className="h-12 w-16 rounded-xl overflow-hidden shrink-0 border border-border bg-black">
                    <img 
                      src={issue.beforeImageUrl} 
                      alt={issue.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[9px] text-amber-500 uppercase">Warning: Duplicate Coordinates</span>
                      <span className="text-[9px] text-muted-foreground">Ticket ID: #{issue.id.substr(-6)}</span>
                    </div>
                    <h4 className="font-bold text-foreground truncate mt-0.5">{issue.title}</h4>
                    <p className="text-[10px] text-muted-foreground truncate">{issue.address}</p>
                  </div>
                </div>
              ))}
              {duplicateFlags.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-6">No duplicate coordinates detected.</p>
              )}
            </div>
          </div>

          {/* Low Confidence CV Detections */}
          <div className="rounded-3xl border border-border bg-card p-5">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5 mb-2">
              <ShieldCheck className="h-4.5 w-4.5 text-primary" />
              Low-Confidence CV Classification Audits
            </h3>
            <p className="text-[10.5px] text-muted-foreground mb-4 leading-normal">
              Reports where the YOLOv11 Computer Vision model matched categories with confidence ratings below 90%. Require manual moderator override validation.
            </p>

            <div className="space-y-3">
              {lowConfidenceIssues.map(issue => (
                <div key={issue.id} className="rounded-2xl border border-border bg-secondary/20 p-3 flex gap-3 text-xs leading-normal justify-between items-center">
                  <div className="flex gap-3 min-w-0">
                    <div className="h-12 w-16 rounded-xl overflow-hidden shrink-0 border border-border bg-black">
                      <img 
                        src={issue.beforeImageUrl} 
                        alt={issue.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-foreground truncate">{issue.title}</h4>
                      <p className="text-[10px] text-muted-foreground uppercase">{issue.category} | Confidence: {(issue.confidence * 100).toFixed(1)}%</p>
                    </div>
                  </div>
                  <button className="rounded-lg bg-primary/10 border border-primary/20 px-2.5 py-1 text-[10px] font-bold text-primary hover:bg-primary/20 transition-all shrink-0">
                    Audit File
                  </button>
                </div>
              ))}
              {lowConfidenceIssues.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-6">All active computer vision matches exhibit high confidence scores (&gt;90%).</p>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Broadcaster & Announcements (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Announcement Creator */}
          <form onSubmit={handleBroadcastSubmit} className="rounded-3xl border border-border bg-card p-5 space-y-4">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5 border-b border-border pb-3">
              <BellRing className="h-4.5 w-4.5 text-primary" />
              Municipal Announcement Broadcaster
            </h3>

            {successMsg && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs font-semibold text-emerald-500">
                {successMsg}
              </div>
            )}

            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Announcement Category
              </label>
              <select
                value={announcementCategory}
                onChange={e => setAnnouncementCategory(e.target.value)}
                className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-2.5 text-xs text-foreground focus:outline-none font-bold"
              >
                <option value="Urgent Alert">Urgent Alert (Monsoon Flood warning)</option>
                <option value="Road Maintenance">Road Maintenance Scheduled</option>
                <option value="Water Disruption">Water Supply Interruptions</option>
                <option value="General News">General City Information</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Message Content
              </label>
              <textarea
                required
                rows={4}
                placeholder="Type broadcast text... (will be routed to SMS, Email, and WhatsApp subscribers in Ward H-West)"
                value={announcement}
                onChange={e => setAnnouncement(e.target.value)}
                className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-3.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all leading-normal"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
            >
              <Send className="h-4 w-4" />
              Broadcast WhatsApp & SMS Updates
            </button>
          </form>

          {/* Operational Logs */}
          <div className="rounded-3xl border border-border bg-secondary/20 p-5 flex gap-3 items-start">
            <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-muted-foreground">
              <h4 className="font-bold text-foreground">Moderator Notice</h4>
              <p className="mt-1">
                To switch operational wards or update department SLA compliance timers, use the **Simulator Widget** in the bottom right corner to shift roles. Switching to a Department Admin role filters tasks by department.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
