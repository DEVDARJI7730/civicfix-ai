'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp, UserRole } from '../context/AppContext';
import { 
  Bell, Sun, Moon, LogOut, CheckCircle, 
  Map, MessageSquare, Award, BarChart2, ShieldAlert,
  Menu, X, Landmark, FileText, ClipboardList
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { activeRole, currentUser, logoutUser, notifications } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Toggle Theme
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    const htmlEl = document.documentElement;
    if (nextTheme === 'dark') {
      htmlEl.classList.add('dark');
    } else {
      htmlEl.classList.remove('dark');
    }
  };

  // Define nav links dynamically based on the active role
  const getNavLinks = (role: UserRole) => {
    switch (role) {
      case 'Citizen':
        return [
          { name: 'Dashboard', href: '/dashboard', icon: ClipboardList },
          { name: 'Report Issue', href: '/report', icon: FileText },
          { name: 'Map View', href: '/map', icon: Map },
          { name: 'Community', href: '/community', icon: MessageSquare },
          { name: 'Rewards', href: '/rewards', icon: Award }
        ];
      case 'Municipal Officer':
        return [
          { name: 'My Tasks', href: '/officer', icon: ClipboardList },
          { name: 'Map View', href: '/map', icon: Map },
          { name: 'Community', href: '/community', icon: MessageSquare }
        ];
      case 'Department Admin':
      case 'Super Admin':
        return [
          { name: 'Admin Hub', href: '/admin', icon: ShieldAlert },
          { name: 'Analytics', href: '/analytics', icon: BarChart2 },
          { name: 'Map View', href: '/map', icon: Map },
          { name: 'Community', href: '/community', icon: MessageSquare }
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks(activeRole);
  const unreadNotifs = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-[100] w-full border-b border-border bg-background/80 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/20">
              <Landmark className="h-5 w-5" />
            </div>
            <span className="font-sans font-bold text-lg tracking-tight text-foreground bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text">
              CivicFix<span className="text-primary">.AI</span>
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        {currentUser && (
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold tracking-wide transition-all ${
                    isActive
                      ? 'bg-secondary text-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-secondary/40 hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-xl border border-border bg-card p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {currentUser && (
            <>
              {/* Notifications Center */}
              <div className="relative">
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="relative rounded-xl border border-border bg-card p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotifs > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                      {unreadNotifs}
                    </span>
                  )}
                </button>

                {/* Notifications Drawer */}
                {notifOpen && (
                  <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-border bg-card p-4 shadow-xl backdrop-blur-md animate-in slide-in-from-top-3 duration-150 z-[200]">
                    <div className="flex items-center justify-between border-b border-border pb-2 mb-2">
                      <span className="text-xs font-bold text-foreground">System Alerts</span>
                      <span className="text-[10px] text-muted-foreground">Real-time SMS & Email routing</span>
                    </div>

                    <div className="max-h-60 overflow-y-auto flex flex-col gap-2">
                      {notifications.length === 0 ? (
                        <p className="text-center text-xs text-muted-foreground py-4">No recent activity logs.</p>
                      ) : (
                        notifications.map(notif => (
                          <div 
                            key={notif.id} 
                            className={`rounded-lg border p-2 text-[11px] leading-snug transition-all ${
                              notif.type === 'SMS' 
                                ? 'bg-amber-500/5 border-amber-500/20 text-amber-600 dark:text-amber-400' 
                                : 'bg-secondary/40 border-border text-foreground'
                            }`}
                          >
                            <div className="flex items-center justify-between font-semibold mb-0.5">
                              <span>[{notif.type}] {notif.title}</span>
                              <span className="text-[9px] font-normal text-muted-foreground">
                                {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-muted-foreground text-[10.5px]">{notif.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Capsule */}
              <div className="hidden sm:flex items-center gap-2.5 rounded-2xl border border-border bg-card p-1 pr-3">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-7 w-7 rounded-xl object-cover bg-secondary"
                />
                <div className="flex flex-col text-left">
                  <span className="text-[11px] font-semibold text-foreground line-clamp-1 leading-tight">{currentUser.name}</span>
                  {currentUser.role === 'Citizen' ? (
                    <span className="text-[9px] text-emerald-500 font-bold leading-none">{currentUser.points} Points</span>
                  ) : (
                    <span className="text-[9px] text-primary font-bold leading-none truncate max-w-[80px]">{currentUser.department || currentUser.role}</span>
                  )}
                </div>
              </div>

              <button
                onClick={logoutUser}
                className="hidden sm:block rounded-xl border border-border bg-card p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}

          {!currentUser && pathname !== '/auth' && (
            <Link
              href="/auth"
              className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground shadow-md shadow-primary/10 hover:bg-primary/95 transition-all"
            >
              Sign In
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          {currentUser && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden rounded-xl border border-border bg-card p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}

          {/* Login Button (if no user) */}
          {!currentUser && pathname !== '/auth' && (
            <Link
              href="/auth"
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
            >
              Get Started
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && currentUser && (
        <div className="md:hidden border-t border-border bg-background p-4 animate-in slide-in-from-top-5 duration-200">
          <nav className="flex flex-col gap-2">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${
                    isActive
                      ? 'bg-secondary text-foreground'
                      : 'text-muted-foreground hover:bg-secondary/40 hover:text-foreground'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {link.name}
                </Link>
              );
            })}
            <div className="border-t border-border mt-3 pt-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-8 w-8 rounded-xl object-cover bg-secondary"
                />
                <div>
                  <p className="text-xs font-semibold text-foreground">{currentUser.name}</p>
                  <p className="text-[10px] text-muted-foreground">{currentUser.role}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  logoutUser();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-rose-500 hover:bg-rose-500/5 transition-all font-semibold"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
