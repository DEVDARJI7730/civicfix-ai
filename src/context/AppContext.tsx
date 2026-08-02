'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DetectionResult } from '../utils/aiSimulator';
import tempDomains from '../lib/tempEmailDomains.json';

export type UserRole = 'Citizen' | 'Municipal Officer' | 'Department Admin' | 'Super Admin';

export interface Comment {
  id: string;
  userName: string;
  userRole: string;
  text: string;
  createdAt: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Assigned' | 'Solved' | 'Rejected';
  lat: number;
  lng: number;
  address: string;
  ward: string;
  city: string;
  department: string;
  reporterName: string;
  reporterEmail: string;
  reporterAvatar: string;
  pointsAwarded: boolean;
  createdAt: string;
  upvotes: number;
  upvotedBy: string[]; // emails
  comments: Comment[];
  assignedOfficer?: string;
  estimatedCost: number;
  estimatedTime: string;
  confidence: number;
  beforeImageUrl: string;
  afterImageUrl?: string;
  volunteers: string[]; // emails
  isDuplicateOf?: string; // ID of primary issue if duplicate
  rejectionReason?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  points: number;
  badges: string[];
  department?: string;
}

export interface NotificationLog {
  id: string;
  title: string;
  message: string;
  type: 'Email' | 'SMS' | 'Push' | 'WhatsApp';
  targetEmail: string;
  createdAt: string;
  read: boolean;
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  cost: number;
  provider: string;
  code: string;
  unlocked: boolean;
}

interface AppContextType {
  currentUser: UserProfile | null;
  activeRole: UserRole;
  issues: Issue[];
  notifications: NotificationLog[];
  rewards: RewardItem[];
  leaderboard: { name: string; points: number; badgeCount: number; rank: number }[];
  setActiveRole: (role: UserRole) => void;
  reportIssue: (issue: Partial<Issue>) => Issue;
  upvoteIssue: (issueId: string) => void;
  addComment: (issueId: string, text: string) => void;
  assignOfficer: (issueId: string, officerName: string) => void;
  resolveIssue: (issueId: string, afterImageUrl: string) => void;
  rejectIssue: (issueId: string, reason: string) => void;
  volunteerForIssue: (issueId: string) => void;
  claimReward: (rewardId: string) => void;
  loginUser: (email: string, role: UserRole, name?: string, avatar?: string) => void;
  logoutUser: () => void;
  clearAllData: () => void;
  updateIssueLocation: (issueId: string, newAddress: string) => void;
}

const DEFAULT_USERS: Record<UserRole, UserProfile> = {
  'Citizen': {
    name: 'Dev Darji',
    email: 'dev.darji@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100',
    role: 'Citizen',
    points: 0,
    badges: []
  },
  'Municipal Officer': {
    name: 'Officer Amit Patel',
    email: 'amit.patel@municipal.gov.in',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
    role: 'Municipal Officer',
    points: 0,
    badges: [],
    department: 'Public Works Department (PWD)'
  },
  'Department Admin': {
    name: 'Director Priya Iyer',
    email: 'priya.iyer@municipal.gov.in',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
    role: 'Department Admin',
    points: 0,
    badges: [],
    department: 'Public Works Department (PWD)'
  },
  'Super Admin': {
    name: 'Commissioner K. Mehta',
    email: 'k.mehta@municipal.gov.in',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100',
    role: 'Super Admin',
    points: 0,
    badges: []
  }
};

const INITIAL_ISSUES: Issue[] = [];

const INITIAL_REWARDS: RewardItem[] = [
  { id: 'rew-1', title: 'Mumbai Metro Card Top-up', description: 'Get a ₹100 recharge voucher on your metro card.', cost: 200, provider: 'MMRDA Metro', code: 'METRO100DX', unlocked: false },
  { id: 'rew-2', title: 'Property Tax Rebate (1%)', description: 'Apply a 1% concession on your annual municipal property tax.', cost: 1000, provider: 'BMC Tax Division', code: 'TAXREBATE1M', unlocked: false },
  { id: 'rew-3', title: 'BEST Bus Smart Pass', description: 'Redeem points for a weekly unlimited bus transit pass.', cost: 350, provider: 'BEST Transit', code: 'BESTPASSWK', unlocked: false },
  { id: 'rew-4', title: 'Nursery Tree Sapling', description: 'Redeem a free indigenous plant sapling from municipal nurseries.', cost: 100, provider: 'Municipal Parks Dept', code: 'SAPLINGFREE', unlocked: false }
];

const getLocalizedRewards = (stateName: string): RewardItem[] => {
  const stateClean = (stateName || '').toLowerCase();
  
  if (stateClean.includes('gujarat')) {
    return [
      { id: 'rew-1', title: 'Gujarat Metro Smart Card Top-up', description: 'Get a ₹100 recharge voucher on your GMRC metro card.', cost: 200, provider: 'GMRC Metro', code: 'METRO100GJ', unlocked: false },
      { id: 'rew-2', title: 'Property Tax Rebate (1%)', description: 'Apply a 1% concession on your annual municipal property tax.', cost: 1000, provider: 'GMC Tax Division', code: 'TAXREBATEGJ', unlocked: false },
      { id: 'rew-3', title: 'GSRTC Bus Smart Pass', description: 'Redeem points for a weekly unlimited state bus transit pass.', cost: 350, provider: 'GSRTC Transit', code: 'GSRTCPASSWK', unlocked: false },
      { id: 'rew-4', title: 'Nursery Tree Sapling', description: 'Redeem a free indigenous plant sapling from municipal nurseries.', cost: 100, provider: 'Municipal Parks Dept', code: 'SAPLINGFREE', unlocked: false }
    ];
  } else if (stateClean.includes('delhi')) {
    return [
      { id: 'rew-1', title: 'DMRC Metro Card Top-up', description: 'Get a ₹100 recharge voucher on your Delhi Metro smart card.', cost: 200, provider: 'DMRC Metro', code: 'METRO100DL', unlocked: false },
      { id: 'rew-2', title: 'Property Tax Rebate (1%)', description: 'Apply a 1% concession on your annual MCD property tax.', cost: 1000, provider: 'MCD Tax Division', code: 'TAXREBATEDL', unlocked: false },
      { id: 'rew-3', title: 'DTC Bus Smart Pass', description: 'Redeem points for a weekly unlimited bus transit pass.', cost: 350, provider: 'DTC Transit', code: 'DTCPASSWK', unlocked: false },
      { id: 'rew-4', title: 'Nursery Tree Sapling', description: 'Redeem a free indigenous plant sapling from municipal nurseries.', cost: 100, provider: 'Municipal Parks Dept', code: 'SAPLINGFREE', unlocked: false }
    ];
  } else {
    // Default/Maharashtra
    return [
      { id: 'rew-1', title: 'Mumbai Metro Card Top-up', description: 'Get a ₹100 recharge voucher on your metro card.', cost: 200, provider: 'MMRDA Metro', code: 'METRO100DX', unlocked: false },
      { id: 'rew-2', title: 'Property Tax Rebate (1%)', description: 'Apply a 1% concession on your annual municipal property tax.', cost: 1000, provider: 'BMC Tax Division', code: 'TAXREBATE1M', unlocked: false },
      { id: 'rew-3', title: 'BEST Bus Smart Pass', description: 'Redeem points for a weekly unlimited bus transit pass.', cost: 350, provider: 'BEST Transit', code: 'BESTPASSWK', unlocked: false },
      { id: 'rew-4', title: 'Nursery Tree Sapling', description: 'Redeem a free indigenous plant sapling from municipal nurseries.', cost: 100, provider: 'Municipal Parks Dept', code: 'SAPLINGFREE', unlocked: false }
    ];
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeRole, setActiveRole] = useState<UserRole>('Citizen');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [initialized, setInitialized] = useState(false);

  // Initialize data from API or localStorage cache fallback
  useEffect(() => {
    const loadInitialData = async () => {
      if (typeof window !== 'undefined') {
        const currentDbVersion = '1.5';
        const storedDbVersion = localStorage.getItem('cf_db_version');
        if (storedDbVersion !== currentDbVersion) {
          localStorage.clear();
          localStorage.setItem('cf_db_version', currentDbVersion);
        }

        // Load active user and role
        const storedUser = localStorage.getItem('cf_user');
        const storedRole = localStorage.getItem('cf_role') as UserRole;
        if (storedUser) {
          setCurrentUser(JSON.parse(storedUser));
        } else {
          setCurrentUser(null);
        }
        if (storedRole) {
          setActiveRole(storedRole);
        } else {
          localStorage.setItem('cf_role', 'Citizen');
        }

        // Load Rewards
        const storedRewards = localStorage.getItem('cf_rewards');
        if (storedRewards) {
          setRewards(JSON.parse(storedRewards));
        } else {
          setRewards(INITIAL_REWARDS);
          localStorage.setItem('cf_rewards', JSON.stringify(INITIAL_REWARDS));
        }

        try {
          // Fetch Issues from backend MongoDB Atlas
          const issuesRes = await fetch('/api/issues');
          if (issuesRes.ok) {
            const fetchedIssues = await issuesRes.json();
            setIssues(fetchedIssues);
            localStorage.setItem('cf_issues', JSON.stringify(fetchedIssues));
          } else {
            const storedIssues = localStorage.getItem('cf_issues');
            if (storedIssues) setIssues(JSON.parse(storedIssues));
          }

          // Fetch Notifications
          const notifsRes = await fetch('/api/notifications');
          if (notifsRes.ok) {
            const fetchedNotifs = await notifsRes.json();
            setNotifications(fetchedNotifs);
            localStorage.setItem('cf_notifs', JSON.stringify(fetchedNotifs));
          } else {
            const storedNotifs = localStorage.getItem('cf_notifs');
            if (storedNotifs) setNotifications(JSON.parse(storedNotifs));
          }
        } catch (err) {
          console.warn('Unable to connect to database backend API, using client offline mode:', err);
          const storedIssues = localStorage.getItem('cf_issues');
          if (storedIssues) setIssues(JSON.parse(storedIssues));
          const storedNotifs = localStorage.getItem('cf_notifs');
          if (storedNotifs) setNotifications(JSON.parse(storedNotifs));
        }

        setInitialized(true);
      }
    };

    loadInitialData();
  }, []);

  // Redirect to login if user is not authenticated and trying to access protected paths
  useEffect(() => {
    if (initialized && !currentUser) {
      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        if (path !== '/auth' && path !== '/') {
          router.push('/auth');
        }
      }
    }
  }, [currentUser, initialized, router]);

  // Localize rewards based on Geolocation
  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
            if (res.ok) {
              const data = await res.json();
              const stateName = data.address.state || '';
              const localized = getLocalizedRewards(stateName);
              
              setRewards(prev => {
                return localized.map(locItem => {
                  const matchingPrev = prev.find(p => p.id === locItem.id);
                  if (matchingPrev && matchingPrev.unlocked) {
                    return { ...locItem, unlocked: true, code: matchingPrev.code };
                  }
                  return locItem;
                });
              });
            }
          } catch (e) {
            console.warn('AppContext rewards localization error:', e);
          }
        },
        (err) => console.warn('AppContext rewards location not allowed:', err)
      );
    }
  }, []);

  // Sync state helpers to localStorage & MongoDB Atlas
  const saveUser = (user: UserProfile | null) => {
    setCurrentUser(user);
    if (user) {
      localStorage.setItem('cf_user', JSON.stringify(user));
      fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
      }).catch(err => console.warn('Offline user update backup:', err));
    } else {
      localStorage.removeItem('cf_user');
    }
  };

  const saveIssues = (updatedIssues: Issue[]) => {
    setIssues(updatedIssues);
    localStorage.setItem('cf_issues', JSON.stringify(updatedIssues));
  };

  const saveNotifications = (updatedNotifs: NotificationLog[]) => {
    setNotifications(updatedNotifs);
    localStorage.setItem('cf_notifs', JSON.stringify(updatedNotifs));
  };

  const saveRewards = (updatedRewards: RewardItem[]) => {
    setRewards(updatedRewards);
    localStorage.setItem('cf_rewards', JSON.stringify(updatedRewards));
  };

  // Actions
  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
    localStorage.setItem('cf_role', role);

    const defaultUser = DEFAULT_USERS[role];
    saveUser(defaultUser);

    addSystemNotification(
      `Role Shifted`,
      `You are now viewing CivicFix AI as a ${role}. Dashboards and access permissions have updated.`,
      defaultUser.email
    );
  };

  const loginUser = (email: string, role: UserRole, name?: string, avatar?: string) => {
    const isTempEmail = (emailStr: string) => {
      if (!emailStr || !emailStr.includes('@')) return true;
      const domain = emailStr.toLowerCase().split('@')[1];
      
      const ALLOWED_DOMAINS = [
        'gmail.com', 'yahoo.com', 'yahoo.co.in', 'ymail.com', 
        'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 
        'icloud.com', 'me.com', 'mac.com', 'proton.me', 
        'protonmail.com', 'zoho.com', 'zoho.in', 'mail.com', 
        'yandex.com', 'gmx.com', 'aol.com', 'phone.civicfix.in',
        'municipal.gov.in', 'municipal.co.in'
      ];
      
      if (ALLOWED_DOMAINS.includes(domain)) return false; 
      if (domain.endsWith('.gov') || domain.endsWith('.gov.in') || domain.endsWith('.nic.in')) return false; 
      if (domain.endsWith('.edu') || domain.endsWith('.edu.in') || domain.endsWith('.ac.in')) return false; 
      
      return true;
    };

    if (isTempEmail(email)) {
      alert('Access Denied: Temporary / disposable email addresses (like @bejum.com) are not allowed on this platform.');
      return;
    }

    const formattedName = name || email.split('@')[0].replace('.', ' ');
    const profile: UserProfile = {
      name: formattedName.charAt(0).toUpperCase() + formattedName.slice(1),
      email,
      avatar: avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(email)}`,
      role,
      points: role === 'Citizen' ? 100 : 0,
      badges: role === 'Citizen' ? ['Quick Joiner'] : []
    };
    saveUser(profile);
    setActiveRole(role);
    localStorage.setItem('cf_role', role);

    addSystemNotification(
      `Welcome to CivicFix AI`,
      `Successfully signed in as ${profile.name} (${role}).`,
      email
    );
  };

  const logoutUser = () => {
    saveUser(null);
    localStorage.removeItem('cf_role');
  };

  const addSystemNotification = (title: string, message: string, email: string) => {
    const newNotif: NotificationLog = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title,
      message,
      type: 'Push',
      targetEmail: email,
      createdAt: new Date().toISOString(),
      read: false
    };
    const updated = [newNotif, ...notifications];
    saveNotifications(updated);

    fetch('/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newNotif)
    }).catch(err => console.warn('Offline notification backup:', err));
  };

  const reportIssue = (issueData: Partial<Issue>): Issue => {
    const email = currentUser?.email || 'anonymous@gmail.com';
    const name = currentUser?.name || 'Anonymous Citizen';
    const avatar = currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';

    const newIssue: Issue = {
      id: `issue-${Date.now()}`,
      title: issueData.title || 'Untitled Civic Complaint',
      description: issueData.description || 'No description provided.',
      category: issueData.category || 'Pothole',
      severity: issueData.severity || 'Medium',
      status: 'Pending',
      lat: issueData.lat || 19.0760,
      lng: issueData.lng || 72.8777,
      address: issueData.address || 'Street Marker, Mumbai',
      ward: issueData.ward || 'Ward H-West',
      city: issueData.city || 'Mumbai',
      department: issueData.department || 'Public Works Department (PWD)',
      reporterName: name,
      reporterEmail: email,
      reporterAvatar: avatar,
      pointsAwarded: false,
      createdAt: new Date().toISOString(),
      upvotes: 1,
      upvotedBy: [email],
      comments: [],
      estimatedCost: issueData.estimatedCost || 8000,
      estimatedTime: issueData.estimatedTime || '48 Hours',
      confidence: issueData.confidence || 0.91,
      beforeImageUrl: issueData.beforeImageUrl || 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400',
      volunteers: []
    };

    const updatedIssues = [newIssue, ...issues];
    saveIssues(updatedIssues);

    if (currentUser && currentUser.role === 'Citizen') {
      const updatedUser = {
        ...currentUser,
        points: currentUser.points + 50
      };
      saveUser(updatedUser);
    }

    addSystemNotification(
      'Complaint Received',
      `Your complaint "${newIssue.title}" has been registered. AI is routing it to the ${newIssue.department}.`,
      email
    );

    const smsNotif: NotificationLog = {
      id: `notif-sms-${Date.now()}`,
      title: 'CivicFix AI SMS Routing',
      message: `CIVICFIX: Ticket #${newIssue.id.substr(-6)} registered. Category: ${newIssue.category}. Severity: ${newIssue.severity}. Status updates will be sent here.`,
      type: 'SMS',
      targetEmail: email,
      createdAt: new Date().toISOString(),
      read: false
    };
    saveNotifications([smsNotif, ...notifications]);

    fetch('/api/issues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newIssue)
    }).catch(err => console.warn('Offline reportIssue backup:', err));

    return newIssue;
  };

  const upvoteIssue = (issueId: string) => {
    if (!currentUser) return;
    const email = currentUser.email;

    const updated = issues.map(iss => {
      if (iss.id === issueId) {
        const alreadyUpvoted = iss.upvotedBy.includes(email);
        const upvotedBy = alreadyUpvoted
          ? iss.upvotedBy.filter(e => e !== email)
          : [...iss.upvotedBy, email];
        const upvotes = alreadyUpvoted ? iss.upvotes - 1 : iss.upvotes + 1;

        if (!alreadyUpvoted) {
          addSystemNotification(
            'Issue Endorsed',
            `You upvoted "${iss.title}". This increases its municipal priority queue weight.`,
            email
          );
        }

        const updatedIssue = { ...iss, upvotes, upvotedBy };
        fetch(`/api/issues/${issueId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedIssue)
        }).catch(err => console.warn('Offline upvote backup:', err));

        return updatedIssue;
      }
      return iss;
    });

    saveIssues(updated);
  };

  const addComment = (issueId: string, text: string) => {
    if (!currentUser) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      userName: currentUser.name,
      userRole: currentUser.role,
      text,
      createdAt: new Date().toISOString()
    };

    const updated = issues.map(iss => {
      if (iss.id === issueId) {
        const updatedIssue = {
          ...iss,
          comments: [...iss.comments, newComment]
        };
        fetch(`/api/issues/${issueId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedIssue)
        }).catch(err => console.warn('Offline addComment backup:', err));

        return updatedIssue;
      }
      return iss;
    });

    saveIssues(updated);
  };

  const assignOfficer = (issueId: string, officerName: string) => {
    const updated = issues.map(iss => {
      if (iss.id === issueId) {
        const officerEmail = 'amit.patel@municipal.gov.in';
        addSystemNotification(
          `New Task Assigned`,
          `Urgent Ticket #${iss.id.substr(-6)}: "${iss.title}" has been assigned to you by Admin Priya Iyer.`,
          officerEmail
        );

        addSystemNotification(
          `Officer Dispatched`,
          `Ticket #${iss.id.substr(-6)} status updated to [Assigned]. Assigned engineer: ${officerName}.`,
          iss.reporterEmail
        );

        const updatedIssue = {
          ...iss,
          status: 'Assigned' as const,
          assignedOfficer: officerName
        };

        fetch(`/api/issues/${issueId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedIssue)
        }).catch(err => console.warn('Offline assignOfficer backup:', err));

        return updatedIssue;
      }
      return iss;
    });

    saveIssues(updated);
  };

  const resolveIssue = (issueId: string, afterImageUrl: string) => {
    const updated = issues.map(iss => {
      if (iss.id === issueId) {
        addSystemNotification(
          `Issue Resolved! 🎉`,
          `Congratulations! Your reported issue "${iss.title}" is fixed. Verify the resolution photo in your dashboard.`,
          iss.reporterEmail
        );

        if (!iss.pointsAwarded && iss.reporterEmail === DEFAULT_USERS['Citizen'].email) {
          const updatedCit = {
            ...DEFAULT_USERS['Citizen'],
            points: DEFAULT_USERS['Citizen'].points + 200
          };
          if (currentUser && currentUser.role === 'Citizen') {
            saveUser({
              ...currentUser,
              points: currentUser.points + 200
            });
          } else {
            DEFAULT_USERS['Citizen'].points += 200;
          }
        }

        const updatedIssue = {
          ...iss,
          status: 'Solved' as const,
          afterImageUrl,
          pointsAwarded: true
        };

        fetch(`/api/issues/${issueId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedIssue)
        }).catch(err => console.warn('Offline resolveIssue backup:', err));

        return updatedIssue;
      }
      return iss;
    });

    saveIssues(updated);
  };

  const rejectIssue = (issueId: string, reason: string) => {
    const updated = issues.map(iss => {
      if (iss.id === issueId) {
        addSystemNotification(
          `Report Closed / Rejected`,
          `Your report "${iss.title}" was closed: ${reason}`,
          iss.reporterEmail
        );

        const updatedIssue = {
          ...iss,
          status: 'Rejected' as const,
          rejectionReason: reason
        };

        fetch(`/api/issues/${issueId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedIssue)
        }).catch(err => console.warn('Offline rejectIssue backup:', err));

        return updatedIssue;
      }
      return iss;
    });

    saveIssues(updated);
  };

  const volunteerForIssue = (issueId: string) => {
    if (!currentUser) return;
    const email = currentUser.email;

    const updated = issues.map(iss => {
      if (iss.id === issueId) {
        const isRegistered = iss.volunteers.includes(email);
        const volunteers = isRegistered
          ? iss.volunteers.filter(e => e !== email)
          : [...iss.volunteers, email];

        if (!isRegistered) {
          addSystemNotification(
            `Registered as Volunteer`,
            `Thank you for volunteering! We will contact you once the clean-up/maintenance drive is scheduled.`,
            email
          );
        }

        const updatedIssue = { ...iss, volunteers };
        fetch(`/api/issues/${issueId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedIssue)
        }).catch(err => console.warn('Offline volunteerForIssue backup:', err));

        return updatedIssue;
      }
      return iss;
    });

    saveIssues(updated);
  };

  const claimReward = (rewardId: string) => {
    if (!currentUser) return;

    const reward = rewards.find(r => r.id === rewardId);
    if (!reward || reward.unlocked) return;

    if (currentUser.points < reward.cost) {
      alert(`Insufficient points! You need ${reward.cost} points, but you have ${currentUser.points}.`);
      return;
    }

    const updatedUser = {
      ...currentUser,
      points: currentUser.points - reward.cost
    };
    saveUser(updatedUser);

    const updatedRewards = rewards.map(r => {
      if (r.id === rewardId) {
        return { ...r, unlocked: true };
      }
      return r;
    });
    saveRewards(updatedRewards);

    addSystemNotification(
      `Reward Redeemed!`,
      `Coupon code unlocked for ${reward.title}: "${reward.code}".`,
      currentUser.email
    );
  };

  const updateIssueLocation = (issueId: string, newAddress: string) => {
    const cityCoords: Record<string, { lat: number; lng: number }> = {
      'Mumbai': { lat: 19.0607, lng: 72.8362 },
      'New Delhi': { lat: 28.6139, lng: 77.2090 },
      'Bengaluru': { lat: 12.9716, lng: 77.5946 },
      'Chennai': { lat: 13.0827, lng: 80.2707 },
      'Kolkata': { lat: 22.5726, lng: 88.3639 },
      'Pune': { lat: 18.5204, lng: 73.8567 },
      'Ahmedabad': { lat: 23.0225, lng: 72.5714 },
      'Surat': { lat: 21.1702, lng: 72.8311 },
      'Vadodara': { lat: 22.3072, lng: 73.1812 },
      'Jamnagar': { lat: 22.4707, lng: 70.0577 },
      'Rajkot': { lat: 22.3039, lng: 70.8022 },
      'Kadi': { lat: 23.29762, lng: 72.33312 }
    };

    let updatedLat = 23.29762;
    let updatedLng = 72.33312;

    const updatedIssues = issues.map(issue => {
      if (issue.id === issueId) {
        const lowerAddr = newAddress.toLowerCase();
        if (lowerAddr.includes('town hall') || lowerAddr.includes('champaben')) {
          updatedLat = 23.29762;
          updatedLng = 72.33312;
        } else {
          const coords = cityCoords[issue.city || 'Mumbai'] || cityCoords['Mumbai'];
          updatedLat = coords.lat + (Math.random() - 0.5) * 0.01;
          updatedLng = coords.lng + (Math.random() - 0.5) * 0.01;
        }

        const updatedIssue = {
          ...issue,
          address: newAddress,
          lat: updatedLat,
          lng: updatedLng
        };

        fetch(`/api/issues/${issueId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedIssue)
        }).catch(err => console.warn('Offline updateIssueLocation backup:', err));

        return updatedIssue;
      }
      return issue;
    });

    saveIssues(updatedIssues);

    const newNotif = {
      id: `notif-${Date.now()}`,
      title: 'Location Updated',
      message: `The address for ticket #${issueId.slice(-4)} has been changed to "${newAddress}".`,
      type: 'SMS' as const,
      targetEmail: currentUser?.email || 'dev.darji@gmail.com',
      read: false,
      createdAt: new Date().toISOString()
    };
    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    localStorage.setItem('cf_notifs', JSON.stringify(updatedNotifs));

    fetch('/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newNotif)
    }).catch(err => console.warn('Offline notification backup:', err));
  };

  const clearAllData = () => {
    localStorage.clear();
    setCurrentUser(DEFAULT_USERS['Citizen']);
    setActiveRole('Citizen');
    setIssues(INITIAL_ISSUES);
    setNotifications([]);
    setRewards(INITIAL_REWARDS);
    alert('Local Database reset completed.');
  };

  const leaderboard = currentUser && currentUser.role === 'Citizen'
    ? [{ name: `${currentUser.name} (You)`, points: currentUser.points, badgeCount: currentUser.badges.length, rank: 1 }]
    : [];

  return (
    <AppContext.Provider
      value={{
        currentUser,
        activeRole,
        issues,
        notifications,
        rewards,
        leaderboard,
        setActiveRole: handleRoleChange,
        reportIssue,
        upvoteIssue,
        addComment,
        assignOfficer,
        resolveIssue,
        rejectIssue,
        volunteerForIssue,
        claimReward,
        loginUser,
        logoutUser,
        clearAllData,
        updateIssueLocation
      }}
    >
      {initialized && children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppContextProvider');
  }
  return context;
};
