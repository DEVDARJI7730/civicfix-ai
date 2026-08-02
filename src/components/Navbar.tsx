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
  const [profileModalOpen, setProfileModalOpen] = useState(false);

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
                  aria-label="View notifications panel"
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
              <button
                onClick={() => setProfileModalOpen(true)}
                className="hidden sm:flex items-center gap-2.5 rounded-2xl border border-border bg-card p-1 pr-3 hover:bg-secondary/40 hover:border-primary/30 transition-all text-left"
              >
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
              </button>

              <button
                onClick={logoutUser}
                className="hidden sm:block rounded-xl border border-border bg-card p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                title="Logout"
                aria-label="Logout of account"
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
              aria-label="Toggle navigation menu"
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
              <button
                onClick={() => {
                  setProfileModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-3 text-left hover:opacity-85 transition-all"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-8 w-8 rounded-xl object-cover bg-secondary"
                />
                <div>
                  <p className="text-xs font-semibold text-foreground">{currentUser.name}</p>
                  <p className="text-[10px] text-muted-foreground">{currentUser.role}</p>
                </div>
              </button>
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
      {/* Profile Details Modal */}
      {profileModalOpen && currentUser && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-background/60 backdrop-blur-sm"
            onClick={() => setProfileModalOpen(false)}
          ></div>
          
          {/* Content Card */}
          <div className="relative w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-2xl animate-in scale-in duration-200 z-[310] text-center font-sans">
            {/* Top Close Button */}
            <button
              onClick={() => setProfileModalOpen(false)}
              className="absolute top-4 right-4 rounded-xl border border-border bg-secondary/50 p-1.5 text-muted-foreground hover:text-foreground transition-all"
            >
              <X className="h-4 w-4" />
            </button>
            
            <div className="flex flex-col items-center mt-2">
              {/* Large Avatar */}
              <div className="relative mb-4">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-20 w-20 rounded-3xl object-cover bg-secondary border-2 border-primary/20 shadow-lg"
                />
                <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground border border-background shadow-md">
                  🏅
                </span>
              </div>
              
              {/* User details */}
              <h3 className="text-lg font-bold text-foreground">{currentUser.name}</h3>
              <span className={`inline-flex items-center text-[10px] font-bold px-2.5 py-0.5 rounded-full border mt-1 mb-4 ${
                currentUser.role === 'Citizen' 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' 
                  : 'bg-primary/10 border-primary/30 text-primary'
              }`}>
                {currentUser.role} Account
              </span>
              
              <div className="w-full space-y-2 border-t border-b border-border py-4 my-2 text-left text-xs font-medium text-muted-foreground">
                <div className="flex justify-between items-center">
                  <span>Registered Email:</span>
                  <span className="text-foreground font-semibold">{currentUser.email}</span>
                </div>
                {currentUser.role === 'Citizen' && (
                  <div className="flex justify-between items-center">
                    <span>Wallet Balance:</span>
                    <span className="text-emerald-500 font-extrabold text-sm">{currentUser.points || 0} Points</span>
                  </div>
                )}
                {currentUser.department && (
                  <div className="flex justify-between items-center">
                    <span>Department:</span>
                    <span className="text-primary font-semibold">{currentUser.department}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span>Badges Earned:</span>
                  <span className="text-foreground font-semibold">
                    {currentUser.role === 'Citizen' ? (currentUser.badges?.length || 0) : 'N/A'}
                  </span>
                </div>
              </div>
              
              {/* Badges gallery if Citizen */}
              {currentUser.role === 'Citizen' && currentUser.badges && currentUser.badges.length > 0 && (
                <div className="w-full text-left mt-3">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2">My Badges</span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentUser.badges.map((b: string) => (
                      <span key={b} className="text-[10.5px] font-bold bg-secondary/80 border border-border px-2.5 py-1 rounded-xl text-foreground flex items-center gap-1">
                        🏆 {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Log Out button */}
              <button
                onClick={() => {
                  logoutUser();
                  setProfileModalOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-2xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 py-2.5 mt-6 text-xs font-bold transition-all"
              >
                <LogOut className="h-4 w-4" />
                Sign Out of Account
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
