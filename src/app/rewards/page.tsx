'use client';

import React from 'react';
import { useApp } from '../../context/AppContext';
import confetti from 'canvas-confetti';
import { 
  Award, Trophy, Gift, CheckCircle, 
  Copy, Check, RefreshCw, Star, HelpCircle 
} from 'lucide-react';

export default function RewardsPage() {
  const { currentUser, rewards, claimReward } = useApp();
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleClaim = (rewardId: string, cost: number) => {
    if (!currentUser) return;
    if (currentUser.points < cost) {
      alert(`You need ${cost} points to redeem this, but you only have ${currentUser.points}.`);
      return;
    }

    claimReward(rewardId);
    
    // Trigger confetti explosion!
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });
  };

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Badge list data
  const badgesList = [
    { name: 'Pothole Patrol', desc: 'Reported 3+ confirmed potholes.', emoji: '🕳️', unlocked: currentUser?.badges.includes('Pothole Patrol') || false },
    { name: 'First Reporter', desc: 'Registered your first issue report.', emoji: '🚀', unlocked: currentUser?.badges.includes('First Reporter') || false },
    { name: 'Civic Champion', desc: 'Successfully helped resolve 2+ tickets.', emoji: '👑', unlocked: currentUser?.badges.includes('Civic Champion') || false },
    { name: 'Green Guardian', desc: 'Volunteered for sanitation cleanups.', emoji: '🌳', unlocked: currentUser?.badges.includes('Green Guardian') || false }
  ];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 font-sans text-left">
      
      {/* Page Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-foreground">Civic Rewards & Badges</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Redeem point credits earned by filing reports and volunteering for municipal smart card codes or tax benefits.
          </p>
        </div>
        
        {/* Balance Display Card */}
        <div className="rounded-3xl border border-primary/20 bg-primary/5 p-4 flex items-center gap-4 shrink-0 min-w-[200px]">
          <div className="rounded-2xl bg-primary text-primary-foreground p-3 shadow-md shadow-primary/20">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Your Wallet Balance</span>
            <span className="text-xl font-extrabold text-foreground flex items-baseline gap-1">
              {currentUser?.points || 0} 
              <span className="text-[10px] text-emerald-500 font-bold">Credits</span>
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Badges (4 cols) vs Rewards Catalog (8 cols) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        
        {/* Left Side: Badges Ledger (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <Award className="h-4.5 w-4.5 text-primary" />
            Unlocked Badges
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {badgesList.map(badge => (
              <div 
                key={badge.name} 
                className={`rounded-2xl border p-3.5 flex gap-3.5 text-xs transition-all ${
                  badge.unlocked 
                    ? 'border-primary/20 bg-primary/5 text-foreground' 
                    : 'border-border bg-card text-muted-foreground opacity-60'
                }`}
              >
                <div className="text-2xl shrink-0 mt-0.5">{badge.emoji}</div>
                <div>
                  <h4 className="font-extrabold text-foreground">{badge.name}</h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{badge.desc}</p>
                  <span className={`inline-block text-[9px] font-bold mt-2 ${
                    badge.unlocked ? 'text-emerald-500' : 'text-muted-foreground'
                  }`}>
                    {badge.unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Rewards Catalog (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <Gift className="h-4.5 w-4.5 text-primary" />
            Claimable Vouchers & Tax Rebates
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rewards.map(item => (
              <div 
                key={item.id} 
                className={`rounded-3xl border p-5 flex flex-col justify-between hover:scale-[1.005] transition-all bg-card ${
                  item.unlocked ? 'border-emerald-500/20 shadow-lg shadow-emerald-500/5' : 'border-border'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="text-[10px] font-bold text-primary uppercase leading-tight">{item.provider}</span>
                    <span className="text-xs font-extrabold text-emerald-500 shrink-0 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                      {item.cost} pts
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-foreground leading-tight">{item.title}</h4>
                  <p className="text-[11px] text-muted-foreground mt-1.5 leading-normal">{item.description}</p>
                </div>

                <div className="mt-6 border-t border-border/50 pt-4">
                  {item.unlocked ? (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-2 justify-between">
                      <div className="min-w-0">
                        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 block leading-none">REDEEM CODE</span>
                        <code className="text-xs font-mono font-extrabold text-foreground truncate select-all">{item.code}</code>
                      </div>
                      <button
                        onClick={() => handleCopy(item.id, item.code)}
                        className="rounded-lg bg-card border border-border p-1.5 text-muted-foreground hover:text-foreground transition-all shrink-0"
                        title="Copy Code"
                      >
                        {copiedId === item.id ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleClaim(item.id, item.cost)}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
                    >
                      <span>Redeem Voucher</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-border bg-secondary/20 p-5 flex gap-3 items-start mt-6">
            <Gift className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-muted-foreground">
              <h4 className="font-bold text-foreground">How do I earn points?</h4>
              <ul className="list-disc pl-4 mt-2 space-y-1.5 text-[10.5px]">
                <li>File a valid infrastructure report: <strong>+50 points</strong>.</li>
                <li>Ticket resolved successfully by officers: <strong>+200 points</strong>.</li>
                <li>Volunteered for local cleanup drives: <strong>+30 points</strong>.</li>
              </ul>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
