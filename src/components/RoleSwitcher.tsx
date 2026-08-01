'use client';

import React, { useState } from 'react';
import { useApp, UserRole } from '../context/AppContext';
import { Shield, User, UserCheck, AlertTriangle, RotateCcw, ChevronUp, ChevronDown } from 'lucide-react';

export default function RoleSwitcher() {
  const { activeRole, setActiveRole, currentUser, clearAllData } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  const rolesList: { role: UserRole; desc: string; icon: any; user: string }[] = [
    { role: 'Citizen', desc: 'File reports, upvote issues, earn points', icon: User, user: 'Rahul Sharma' },
    { role: 'Municipal Officer', desc: 'Inspect tickets, upload resolution proofs', icon: UserCheck, user: 'Officer Amit Patel' },
    { role: 'Department Admin', desc: 'Manage ward queues, assign field staff', icon: Shield, user: 'Director Priya Iyer' },
    { role: 'Super Admin', desc: 'City-wide metrics, SLA performance, fraud analysis', icon: AlertTriangle, user: 'Commissioner K. Mehta' }
  ];

  return (
    <div className="fixed bottom-6 left-6 z-[9999] flex flex-col items-start font-sans">
      {isOpen && (
        <div className="mb-3 w-80 rounded-2xl border border-border bg-card p-4 shadow-2xl backdrop-blur-lg animate-in slide-in-from-bottom-5 duration-200">
          <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
            <h4 className="font-semibold text-foreground text-sm">Role & Persona Simulator</h4>
            <button 
              onClick={clearAllData}
              title="Reset Local DB" 
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
            >
              <RotateCcw className="h-3 w-3" />
              Reset DB
            </button>
          </div>

          <p className="mb-3 text-[11px] text-muted-foreground">
            Switch roles to experience different workflows and dashboards in the simulation.
          </p>

          <div className="flex flex-col gap-2">
            {rolesList.map(item => {
              const Icon = item.icon;
              const isSelected = activeRole === item.role;
              return (
                <button
                  key={item.role}
                  onClick={() => {
                    setActiveRole(item.role);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-start gap-3 rounded-xl border p-2.5 text-left transition-all hover:scale-[1.01] ${
                    isSelected
                      ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary/30'
                      : 'border-border bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  <div className={`mt-0.5 rounded-lg p-1.5 ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-foreground">{item.role}</span>
                      {isSelected && (
                        <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                      )}
                    </div>
                    <p className="truncate text-[10px] text-muted-foreground">Logged as: {item.user}</p>
                    <p className="text-[10px] leading-tight text-muted-foreground mt-0.5">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full border border-primary/20 bg-primary/90 px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:bg-primary active:scale-95"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        Simulator: <span className="underline font-bold">{activeRole}</span>
        {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
      </button>
    </div>
  );
}
