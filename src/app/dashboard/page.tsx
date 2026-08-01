'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import { 
  Camera, Map, Award, Shield, 
  Clock, CheckCircle2, ChevronRight, AlertCircle,
  Plus, Users, Trophy, BellRing, Info, Edit3, MapPin
} from 'lucide-react';

export default function Dashboard() {
  const { currentUser, issues, leaderboard, notifications, updateIssueLocation } = useApp();
  const [editingIssueId, setEditingIssueId] = useState<string | null>(null);
  const [editAddressValue, setEditAddressValue] = useState('');
  const [userLocation, setUserLocation] = useState('Ward H-West Mumbai');

  // Filter issues reported by this citizen
  const citizenEmail = currentUser?.email || 'rahul.sharma@gmail.com';
  const myIssues = issues.filter(iss => iss.reporterEmail === citizenEmail);
  const solvedIssuesCount = issues.filter(iss => iss.status === 'Solved').length;

  // Auto-detect location
  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          // Reverse-geocode to get the city/area name in real-time
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
            if (res.ok) {
              const data = await res.json();
              const addr = data.address;
              const place = addr.city || addr.town || addr.village || addr.suburb || addr.state_district || 'Local Area';
              const state = addr.state || '';
              setUserLocation(`${place}, ${state}`);
            } else {
              setUserLocation(`GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
            }
          } catch (err) {
            setUserLocation(`GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          }
        },
        (error) => {
          console.warn('Dashboard geolocation error:', error);
        }
      );
    }
  }, []);

  const statusColors = {
    Pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Assigned: 'bg-primary/10 text-primary border-primary/20',
    Solved: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    Rejected: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 font-sans">
      
      {/* Welcome Card & Hero Quick Action */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mb-8">
        
        {/* Profile Card */}
        <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-6 flex flex-col justify-between relative overflow-hidden text-left">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-primary/5 blur-3xl"></div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100'}
                alt={currentUser?.name}
                className="h-14 w-14 rounded-2xl object-cover bg-secondary border border-border"
              />
              <div>
                <h2 className="text-xl font-bold text-foreground">Jai Hind, {currentUser?.name}!</h2>
                <p className="text-xs text-muted-foreground">Citizen Contributor | {userLocation}</p>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {currentUser?.badges.slice(0, 3).map(badge => (
                    <span key={badge} className="inline-flex items-center text-[9px] font-bold bg-primary/5 text-primary border border-primary/20 px-2 py-0.5 rounded-full">
                      🏅 {badge}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Score box */}
            <div className="rounded-2xl bg-secondary/50 border border-border p-3 text-center sm:text-right min-w-[100px]">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Wallet Balance</span>
              <span className="text-2xl font-extrabold text-emerald-500">{currentUser?.points || 0}</span>
              <span className="text-[10px] text-muted-foreground font-semibold block">Points Earned</span>
            </div>
          </div>

          <div className="border-t border-border mt-6 pt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs text-muted-foreground font-semibold">
              <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> {myIssues.length} Reported</span>
              <span className="flex items-center gap-1"><Award className="h-4 w-4 text-primary" /> Level 3 Contributor</span>
            </div>
            <Link 
              href="/rewards" 
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              Redeem Rewards <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Quick Report Panel */}
        <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6 flex flex-col justify-between text-left">
          <div>
            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20 uppercase tracking-widest mb-3">
              AI Automated
            </span>
            <h3 className="text-lg font-bold text-foreground">File a New Complaint</h3>
            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
              Upload a picture of potholes, broken lighting, or sewage leaks. Our AI processes details instantly and routes it directly to municipal field officers.
            </p>
          </div>
          <Link
            href="/report"
            className="mt-6 w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10 hover:scale-[1.01]"
          >
            <Camera className="h-4.5 w-4.5" />
            Take/Upload Photo
          </Link>
        </div>

      </div>

      {/* Main Grid: My Complaints Feed vs Sidebars */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        
        {/* Left Column: Citizen Reports Timeline */}
        <div className="lg:col-span-2 space-y-6 text-left">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground">My Reported Issues ({myIssues.length})</h3>
            <Link href="/map" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
              View on Map <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {myIssues.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
              <AlertCircle className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
              <h4 className="text-sm font-bold text-foreground">No reports submitted yet</h4>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                Help fix your neighborhood infrastructure. Take a photo and file your first complaint to earn points!
              </p>
              <Link
                href="/report"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all"
              >
                <Plus className="h-3.5 w-3.5" /> Create Report
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {myIssues.map(issue => (
                <div key={issue.id} className="rounded-3xl border border-border bg-card p-4 hover:border-muted-foreground/35 transition-all flex flex-col sm:flex-row gap-4">
                  {/* Photo Thumbnail */}
                  <div className="w-full sm:w-28 h-20 rounded-2xl overflow-hidden shrink-0 border border-border">
                    <img 
                      src={issue.beforeImageUrl} 
                      alt={issue.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Card Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase">{issue.category}</span>
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[9px] font-bold ${statusColors[issue.status]}`}>
                          {issue.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-foreground truncate">{issue.title}</h4>
                      {editingIssueId === issue.id ? (
                        <div className="flex items-center gap-2 mt-1.5 w-full max-w-md">
                          <input 
                            type="text" 
                            value={editAddressValue}
                            onChange={e => setEditAddressValue(e.target.value)}
                            className="flex-1 rounded-lg border border-border bg-secondary/60 py-1 px-2.5 text-xs text-foreground focus:outline-none focus:border-primary/50"
                          />
                          <button
                            onClick={() => {
                              if (editAddressValue.trim()) {
                                updateIssueLocation(issue.id, editAddressValue.trim());
                                setEditingIssueId(null);
                              }
                            }}
                            className="px-2.5 py-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-lg hover:bg-primary/90 transition-all"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingIssueId(null)}
                            className="px-2.5 py-1 bg-secondary text-muted-foreground text-[10px] font-bold rounded-lg hover:text-foreground transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 mt-0.5 group">
                          <p className="text-xs text-muted-foreground line-clamp-1">{issue.address}</p>
                          <button
                            onClick={() => {
                              setEditingIssueId(issue.id);
                              setEditAddressValue(issue.address);
                            }}
                            className="p-1 rounded bg-secondary/50 hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Update location address"
                          >
                            <Edit3 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Progress details */}
                    <div className="border-t border-border mt-3 pt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground font-semibold">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Reported {new Date(issue.createdAt).toLocaleDateString()}</span>
                      {issue.status === 'Assigned' && (
                        <span className="text-primary font-bold">Assigned to {issue.assignedOfficer}</span>
                      )}
                      {issue.status === 'Solved' && (
                        <span className="text-emerald-500 font-bold flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> resolved (+200 pts)
                        </span>
                      )}
                      <Link 
                        href={`/community?issue=${issue.id}`}
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        Discussion ({issue.comments.length})
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SLA Department Health Information */}
          <div className="rounded-3xl border border-border bg-secondary/20 p-5 flex gap-4 items-start">
            <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-foreground">AI Automatic Routing Notice</h4>
              <p className="text-[11px] leading-relaxed text-muted-foreground mt-1">
                Your complaints are filtered for duplicates based on geolocation mapping. Tickets within 50 meters of existing issues are automatically linked to save municipal corporation resources and raise the priority rating.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Leaderboards & Notifications */}
        <div className="space-y-6 text-left">
          
          {/* Leaderboard panel */}
          <div className="rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <Trophy className="h-4.5 w-4.5 text-amber-500" />
                City Leaderboard
              </h3>
              <span className="text-[10px] font-semibold text-muted-foreground uppercase">Monsoon W1</span>
            </div>

            <div className="flex flex-col gap-3">
              {leaderboard.map(user => (
                <div key={user.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className={`text-xs font-extrabold h-5 w-5 flex items-center justify-center rounded-full ${
                      user.rank === 1 ? 'bg-amber-500/10 text-amber-500' :
                      user.rank === 2 ? 'bg-slate-300/25 text-foreground' :
                      user.rank === 3 ? 'bg-amber-700/10 text-amber-700' : 'text-muted-foreground'
                    }`}>
                      {user.rank}
                    </span>
                    <span className="text-xs font-semibold text-foreground line-clamp-1">{user.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-right shrink-0">
                    <span className="text-xs font-bold text-emerald-500">{user.points}</span>
                    <span className="text-[10px] text-muted-foreground">pts</span>
                  </div>
                </div>
              ))}
            </div>

            <Link href="/rewards" className="w-full mt-4 flex items-center justify-center gap-1 rounded-xl bg-secondary py-2 text-xs font-bold text-foreground hover:bg-muted transition-all">
              View Badges & Perks
            </Link>
          </div>

          {/* Live System Alerts */}
          <div className="rounded-3xl border border-border bg-card p-5">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5 mb-4">
              <BellRing className="h-4.5 w-4.5 text-primary" />
              Live SMS Routing Logs
            </h3>

            <div className="space-y-3">
              {notifications.slice(0, 3).map(notif => (
                <div key={notif.id} className="border-b border-border last:border-0 pb-3 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-primary">[{notif.type}]</span>
                    <span className="text-[9px] text-muted-foreground">
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <h4 className="text-[11px] font-bold text-foreground mt-0.5">{notif.title}</h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2 leading-snug">{notif.message}</p>
                </div>
              ))}
              {notifications.length === 0 && (
                <p className="text-center text-xs text-muted-foreground py-2">No recent system notifications.</p>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
