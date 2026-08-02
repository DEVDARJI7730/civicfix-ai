'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp, UserRole } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Landmark, Mail, Phone, Lock, ArrowRight, ShieldCheck, User } from 'lucide-react';
import tempDomains from '@/lib/tempEmailDomains.json';

export default function AuthPage() {
  const router = useRouter();
  const { loginUser } = useApp();

  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  const [role, setRole] = useState<UserRole>('Citizen');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [hasRealClientId, setHasRealClientId] = useState(false);

  // Registration & Password Reset States
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>('login');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerRole, setRegisterRole] = useState<UserRole>('Citizen');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register OTP flow states
  const [isRegisteringOtpSent, setIsRegisteringOtpSent] = useState(false);
  const [registerOtp, setRegisterOtp] = useState('');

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

  // Initialize Google Sign-in dynamically
  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const isConfigured = !!clientId && clientId !== 'your-google-client-id.apps.googleusercontent.com' && clientId.trim() !== '';
    setHasRealClientId(isConfigured);

    // Dynamically inject the Google GIS script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);

    script.onload = () => {
      try {
        // @ts-ignore
        window.google?.accounts.id.initialize({
          client_id: clientId || 'dummy-id',
          callback: async (response: any) => {
            try {
              const token = response.credential;
              const base64Url = token.split('.')[1];
              const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
              const jsonPayload = decodeURIComponent(
                window.atob(base64)
                  .split('')
                  .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                  .join('')
              );
              const payload = JSON.parse(jsonPayload);
              
              if (isTempEmail(payload.email)) {
                setError('Access Denied: Temporary / disposable email addresses (like @bejum.com) are not allowed on this platform.');
                return;
              }

              // Google Login automatically registers the user in backend if they don't exist
              await fetch('/api/users', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  email: payload.email,
                  name: payload.name,
                  role: mode === 'register' ? registerRole : role,
                  avatar: payload.picture,
                  points: (mode === 'register' ? registerRole : role) === 'Citizen' ? 100 : 0,
                  badges: (mode === 'register' ? registerRole : role) === 'Citizen' ? ['Quick Joiner'] : []
                })
              });

              loginUser(payload.email, mode === 'register' ? registerRole : role, payload.name, payload.picture);
              router.push((mode === 'register' ? registerRole : role) === 'Citizen' ? '/dashboard' : (mode === 'register' ? registerRole : role) === 'Municipal Officer' ? '/officer' : '/admin');
            } catch (err) {
              console.error('Google Sign-In parsing failed:', err);
              setError('Google Sign-In failed to authenticate. Please try again.');
            }
          }
        });
        
        const btnEl = document.getElementById('google-signin-button');
        if (btnEl && isConfigured) {
          // @ts-ignore
          window.google?.accounts.id.renderButton(btnEl, {
            theme: 'outline',
            size: 'large',
            width: 320
          });
        }
      } catch (err) {
        console.warn('Google Identity initialization deferred:', err);
      }
    };

    return () => {
      try {
        document.head.removeChild(script);
      } catch (e) {}
    };
  }, [role, mode, registerRole]);

  // Handle Simulated Google Login
  const handleSimulatedGoogleLogin = async () => {
    const activeRoleSelection = mode === 'register' ? registerRole : role;
    const mockEmail = activeRoleSelection === 'Citizen' ? 'rahul.sharma@gmail.com' : 
                      activeRoleSelection === 'Municipal Officer' ? 'amit.patel@municipal.gov.in' :
                      activeRoleSelection === 'Department Admin' ? 'priya.iyer@municipal.gov.in' : 'k.mehta@municipal.gov.in';
    const mockName = activeRoleSelection === 'Citizen' ? 'Rahul Sharma' : 
                     activeRoleSelection === 'Municipal Officer' ? 'Officer Amit Patel' :
                     activeRoleSelection === 'Department Admin' ? 'Director Priya Iyer' : 'Commissioner K. Mehta';
    const mockAvatar = activeRoleSelection === 'Citizen' ? 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=100' :
                      activeRoleSelection === 'Municipal Officer' ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100' :
                      activeRoleSelection === 'Department Admin' ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100' :
                      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100';
    
    // Register in DB
    await fetch('/api/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: mockEmail,
        name: mockName,
        role: activeRoleSelection,
        avatar: mockAvatar,
        points: activeRoleSelection === 'Citizen' ? 100 : 0,
        badges: activeRoleSelection === 'Citizen' ? ['Quick Joiner'] : []
      })
    });

    loginUser(mockEmail, activeRoleSelection, mockName, mockAvatar);
    router.push(activeRoleSelection === 'Citizen' ? '/dashboard' : activeRoleSelection === 'Municipal Officer' ? '/officer' : '/admin');
  };

  // Handle Registration Form Submit (Verify OTP flow)
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!isRegisteringOtpSent) {
      // Step 1: Submit details and send registration code
      if (!registerName || !registerEmail) {
        setError('Please provide both your name and email address.');
        return;
      }
      if (!registerPassword || !registerConfirmPassword) {
        setError('Please enter a password and confirm it.');
        return;
      }
      if (registerPassword !== registerConfirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (isTempEmail(registerEmail)) {
        setError('Access Denied: Temporary / disposable email addresses (like @bejum.com) are not allowed.');
        return;
      }

      try {
        const res = await fetch('/api/auth/register-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: registerEmail })
        });

        if (res.ok) {
          const data = await res.json();
          if (data.emailSent) {
            setSuccessMessage('A registration verification code has been sent to your Gmail account!');
          } else {
            setSuccessMessage(`[Demo Sandbox] Code generated! Enter the OTP below to complete registration.`);
            if (data.simulatedOtp) {
              setSimulatedOtp(data.simulatedOtp);
            }
          }
          setIsRegisteringOtpSent(true);
          setRegisterOtp('');
        } else {
          const data = await res.json();
          setError(data.error || 'Registration request failed.');
        }
      } catch (err) {
        setError('Failed to reach registration server. Please try again.');
      }
    } else {
      // Step 2: Validate code and create account
      if (!registerOtp) {
        setError('Please enter the 4-digit code sent to your email.');
        return;
      }

      try {
        const res = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: registerEmail,
            name: registerName,
            role: registerRole,
            password: registerPassword,
            otp: registerOtp,
            avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(registerEmail)}`,
            points: registerRole === 'Citizen' ? 100 : 0,
            badges: registerRole === 'Citizen' ? ['Quick Joiner'] : []
          })
        });

        if (res.ok) {
          setSuccessMessage('Registration successful! You can now log in using your password.');
          setMode('login');
          setEmail(registerEmail);
          setRole(registerRole);
          setLoginPassword('');
          
          // Clear states
          setRegisterName('');
          setRegisterEmail('');
          setRegisterPassword('');
          setRegisterConfirmPassword('');
          setIsRegisteringOtpSent(false);
          setRegisterOtp('');
          setSimulatedOtp('');
        } else {
          const data = await res.json();
          setError(data.error || 'Verification failed. Please try again.');
        }
      } catch (err) {
        setError('Failed to complete verification. Please check connection.');
      }
    }
  };

  // Handle Login Form Submit (Hashing and Server-side Check)
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide an email address.');
      return;
    }
    if (!loginPassword) {
      setError('Please enter your account password.');
      return;
    }
    if (isTempEmail(email)) {
      setError('Access Denied: Temporary / disposable email addresses (like @bejum.com) are not allowed on this platform.');
      return;
    }
    setError('');
    setSuccessMessage('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: loginPassword })
      });

      if (res.ok) {
        const data = await res.json();
        const user = data.user;
        loginUser(user.email, user.role, user.name, user.avatar);
        router.push(user.role === 'Citizen' ? '/dashboard' : user.role === 'Municipal Officer' ? '/officer' : '/admin');
      } else {
        const data = await res.json();
        setError(data.error || 'Incorrect email or password. Please try again.');
      }
    } catch (err) {
      setError('Failed to authenticate. Please check your network connection.');
    }
  };

  // Handle Forgot Password Form Submit
  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerEmail) {
      setError('Please enter your registered email address.');
      return;
    }
    if (isTempEmail(registerEmail)) {
      setError('Temporary email addresses cannot request password resets.');
      return;
    }
    setError('');
    setSuccessMessage('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: registerEmail })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.emailSent) {
          setSuccessMessage('A password reset verification code has been sent to your Gmail account!');
        } else {
          setSuccessMessage(`[Demo Sandbox] Code generated! Enter the OTP below to reset password.`);
          if (data.simulatedOtp) {
            setSimulatedOtp(data.simulatedOtp);
          }
        }
        setMode('reset');
        setOtpCode('');
        setRegisterPassword('');
        setRegisterConfirmPassword('');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to process password reset request.');
      }
    } catch (err) {
      setError('Unable to reach password reset server. Please try again.');
    }
  };

  // Handle Reset Password Form Submit
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) {
      setError('Please enter the 4-digit code.');
      return;
    }
    if (!registerPassword || !registerConfirmPassword) {
      setError('Please enter and confirm your new password.');
      return;
    }
    if (registerPassword !== registerConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setSuccessMessage('');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: registerEmail,
          otp: otpCode,
          newPassword: registerPassword
        })
      });

      if (res.ok) {
        setSuccessMessage('Password reset successful! You can now log in using your new password.');
        setMode('login');
        setEmail(registerEmail);
        setLoginPassword('');
        setRegisterEmail('');
        setRegisterPassword('');
        setRegisterConfirmPassword('');
        setSimulatedOtp('');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to reset password.');
      }
    } catch (err) {
      setError('Unable to reset password. Please try again.');
    }
  };

  const handlePhoneRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    
    if (phone.length < 10) {
      setError('Please enter a valid 10-digit Indian phone number.');
      return;
    }

    try {
      const res = await fetch('/api/auth/phone-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.smsSent) {
          setSuccessMessage('A login verification SMS code has been sent to your mobile number!');
          setSimulatedOtp('');
        } else {
          setSuccessMessage('[Demo Sandbox] Simulated code generated. Enter the code below.');
          if (data.simulatedOtp) {
            setSimulatedOtp(data.simulatedOtp);
          }
        }
        setOtpSent(true);
        setOtpCode('');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to request SMS code.');
      }
    } catch (err) {
      setError('Unable to contact authentication server. Please try again.');
    }
  };

  const handlePhoneVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) {
      setError('Please enter the 4-digit code.');
      return;
    }
    setError('');
    setSuccessMessage('');

    try {
      const res = await fetch('/api/auth/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp: otpCode })
      });

      if (res.ok) {
        const data = await res.json();
        const user = data.user;
        loginUser(user.email, user.role, user.name, user.avatar);
        router.push('/dashboard');
      } else {
        const data = await res.json();
        setError(data.error || 'Incorrect verification code. Please try again.');
      }
    } catch (err) {
      setError('Failed to complete verification. Please check connection.');
    }
  };

  return (
    <div className="flex flex-1 min-h-[calc(100vh-64px)] items-center justify-center p-4 sm:p-6 lg:p-8 bg-background relative overflow-hidden font-sans">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px]"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl backdrop-blur-md"
      >
        <div className="text-center mb-6">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white mb-3 shadow-md shadow-primary/20">
            <Landmark className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            {mode === 'login' && 'Welcome to CivicFix AI'}
            {mode === 'register' && (isRegisteringOtpSent ? 'Verify Registration' : 'Create a New Account')}
            {mode === 'forgot' && 'Reset Password'}
            {mode === 'reset' && 'Set New Password'}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {mode === 'login' && 'Access citizen reporting portals or municipal corporation consoles.'}
            {mode === 'register' && (isRegisteringOtpSent ? `Enter the 4-digit code sent to ${registerEmail}` : 'Register your email in the municipal corporation directory.')}
            {mode === 'forgot' && 'Verification OTP code will be sent to your Gmail.'}
            {mode === 'reset' && `Enter the verification code sent to ${registerEmail}`}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-left text-xs font-medium text-rose-500">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-left text-xs font-medium text-emerald-500">
            {successMessage}
          </div>
        )}

        {/* FORGOT/REGISTRATION PASSWORD SIMULATION OTP DISPLAY */}
        {((mode === 'reset') || (mode === 'register' && isRegisteringOtpSent)) && simulatedOtp && (
          <div className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-left text-xs font-medium text-amber-500 flex items-center gap-2 animate-pulse">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>[Demo Sandbox] Email OTP code sent: <strong className="text-foreground underline">{simulatedOtp}</strong></span>
          </div>
        )}

        {mode === 'login' && (
          <>
            {/* Persona Select */}
            <div className="mb-6">
              <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-2 text-left">
                Select Your Workspace Persona
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['Citizen', 'Municipal Officer', 'Department Admin', 'Super Admin'] as UserRole[]).map(r => (
                  <button
                    key={r}
                    onClick={() => {
                      setRole(r);
                      setOtpSent(false);
                    }}
                    className={`py-2 px-1 text-center rounded-xl border text-[11px] font-bold transition-all ${
                      role === r
                        ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary/20'
                        : 'border-border bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Login Tabs */}
            <div className="flex border-b border-border mb-6">
              <button
                onClick={() => { setAuthMethod('email'); setError(''); }}
                className={`flex-1 pb-2 text-center text-xs font-semibold border-b-2 transition-all ${
                  authMethod === 'email' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                Email Code
              </button>
              <button
                onClick={() => { setAuthMethod('phone'); setError(''); }}
                className={`flex-1 pb-2 text-center text-xs font-semibold border-b-2 transition-all ${
                  authMethod === 'phone' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                OTP Login (SMS)
              </button>
            </div>

            <AnimatePresence mode="wait">
              {authMethod === 'email' && (
                <motion.form
                  key="email-form"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onSubmit={handleEmailSubmit}
                  className="space-y-4 text-left"
                >
                  <div>
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                      <input
                        type="email"
                        required
                        placeholder="name@municipal.gov.in or personal email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                        Password
                      </label>
                      <button 
                        type="button"
                        onClick={() => { setMode('forgot'); setError(''); setSuccessMessage(''); setRegisterEmail(email); }}
                        className="text-[10px] font-semibold text-primary hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                      <input
                        type="password"
                        required
                        placeholder="Enter your account password"
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                        className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
                  >
                    Sign In with Email <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </motion.form>
              )}

              {authMethod === 'phone' && (
                <motion.div
                  key="phone-form"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="text-left"
                >
                  {!otpSent ? (
                    <form onSubmit={handlePhoneRequestOtp} className="space-y-4">
                      <div>
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                          Indian Phone Number
                        </label>
                        <div className="relative flex">
                          <span className="inline-flex items-center rounded-l-xl border border-r-0 border-border bg-secondary px-3 text-xs text-muted-foreground">
                            +91
                          </span>
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            pattern="[0-9]{10}"
                            placeholder="9876543210"
                            value={phone}
                            onChange={e => setPhone(e.target.value)}
                            className="w-full rounded-r-xl border border-border bg-secondary/50 py-2.5 px-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
                      >
                        Send OTP Verification <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handlePhoneVerifyOtp} className="space-y-4">
                      {simulatedOtp ? (
                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs font-medium text-amber-500 flex items-center gap-2 mb-2 animate-pulse">
                          <ShieldCheck className="h-4 w-4 shrink-0" />
                          <span>[Demo Sandbox] Simulated OTP code sent: <strong className="text-foreground underline">{simulatedOtp}</strong></span>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs font-medium text-emerald-500 flex items-center gap-2 mb-2">
                          <ShieldCheck className="h-4 w-4 shrink-0" />
                          <span>A verification SMS code has been sent to your phone number +91 {phone.slice(-4).padStart(10, '*')}!</span>
                        </div>
                      )}

                      <div>
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                          Enter 4-Digit Code
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={4}
                          placeholder="Type the code shown above"
                          value={otpCode}
                          onChange={e => setOtpCode(e.target.value)}
                          className="w-full text-center tracking-widest text-lg font-bold rounded-xl border border-border bg-secondary/50 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setOtpSent(false)}
                          className="flex-1 rounded-xl border border-border bg-secondary/40 py-2.5 text-xs font-bold text-foreground hover:bg-secondary transition-all"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          className="flex-[2] rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
                        >
                          Verify & Log In
                        </button>
                      </div>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom link to switch to Register Mode */}
            <div className="mt-5 text-center text-xs">
              <span className="text-muted-foreground">New to CivicFix? </span>
              <button 
                onClick={() => { setMode('register'); setError(''); setSuccessMessage(''); setIsRegisteringOtpSent(false); }}
                className="text-primary font-bold hover:underline"
              >
                Create a new account
              </button>
            </div>
          </>
        )}

        {mode === 'register' && (
          /* REGISTRATION MODE FORM */
          <motion.form
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onSubmit={handleRegisterSubmit}
            className="space-y-4 text-left"
          >
            {!isRegisteringOtpSent ? (
              <>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={registerName}
                      onChange={e => setRegisterName(e.target.value)}
                      className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                    <input
                      type="email"
                      required
                      placeholder="personal or work email"
                      value={registerEmail}
                      onChange={e => setRegisterEmail(e.target.value)}
                      className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                    <input
                      type="password"
                      required
                      placeholder="Create a strong password"
                      value={registerPassword}
                      onChange={e => setRegisterPassword(e.target.value)}
                      className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                    Retype Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                    <input
                      type="password"
                      required
                      placeholder="Re-enter password to match"
                      value={registerConfirmPassword}
                      onChange={e => setRegisterConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                    Choose Account Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Citizen', 'Municipal Officer', 'Department Admin', 'Super Admin'] as UserRole[]).map(r => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRegisterRole(r)}
                        className={`py-2 px-1 text-center rounded-xl border text-[11px] font-bold transition-all ${
                          registerRole === r
                            ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary/20'
                            : 'border-border bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="bg-secondary/40 rounded-xl p-3 border border-border text-[11px] font-semibold space-y-1 block text-left">
                  <div><span className="text-muted-foreground">Registering:</span> <strong className="text-foreground">{registerName}</strong></div>
                  <div><span className="text-muted-foreground">Email:</span> <strong className="text-foreground">{registerEmail}</strong></div>
                  <div><span className="text-muted-foreground">Role:</span> <strong className="text-foreground">{registerRole}</strong></div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                    Enter 4-Digit Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    placeholder="0000"
                    value={registerOtp}
                    onChange={e => setRegisterOtp(e.target.value)}
                    className="w-full text-center tracking-widest text-lg font-bold rounded-xl border border-border bg-secondary/50 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => { setIsRegisteringOtpSent(false); setError(''); setSuccessMessage(''); }}
                  className="text-[10px] font-bold text-primary hover:underline block text-center w-full"
                >
                  ← Wrong details? Edit Name or Email
                </button>
              </>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
            >
              {isRegisteringOtpSent ? 'Confirm & Create Account' : 'Send Registration OTP Code'} <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {/* Switch back to Login Mode */}
            <div className="mt-5 text-center text-xs">
              <span className="text-muted-foreground">Already registered? </span>
              <button 
                type="button"
                onClick={() => { setMode('login'); setError(''); setSuccessMessage(''); setIsRegisteringOtpSent(false); }}
                className="text-primary font-bold hover:underline"
              >
                Sign In instead
              </button>
            </div>
          </motion.form>
        )}

        {mode === 'forgot' && (
          /* FORGOT PASSWORD FORM */
          <motion.form
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onSubmit={handleForgotPasswordSubmit}
            className="space-y-4 text-left"
          >
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  type="email"
                  required
                  placeholder="Enter your registered Gmail account"
                  value={registerEmail}
                  onChange={e => setRegisterEmail(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
            >
              Send Reset OTP <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="mt-5 text-center text-xs">
              <button 
                type="button"
                onClick={() => { setMode('login'); setError(''); setSuccessMessage(''); }}
                className="text-primary font-bold hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          </motion.form>
        )}

        {mode === 'reset' && (
          /* RESET PASSWORD FORM */
          <motion.form
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onSubmit={handleResetPasswordSubmit}
            className="space-y-4 text-left"
          >
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Enter 4-Digit Code
              </label>
              <input
                type="text"
                required
                maxLength={4}
                placeholder="0000"
                value={otpCode}
                onChange={e => setOtpCode(e.target.value)}
                className="w-full text-center tracking-widest text-lg font-bold rounded-xl border border-border bg-secondary/50 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  type="password"
                  required
                  placeholder="Enter new password"
                  value={registerPassword}
                  onChange={e => setRegisterPassword(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Retype New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  type="password"
                  required
                  placeholder="Re-enter password to match"
                  value={registerConfirmPassword}
                  onChange={e => setRegisterConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
            >
              Confirm & Reset Password <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="mt-5 text-center text-xs">
              <button 
                type="button"
                onClick={() => { setMode('forgot'); setError(''); setSuccessMessage(''); }}
                className="text-primary font-bold hover:underline"
              >
                Resend code
              </button>
            </div>
          </motion.form>
        )}

        {/* Global OAuth Dividers & Google (Active in both Login & Register modes) */}
        {(mode === 'login' || (mode === 'register' && !isRegisteringOtpSent)) && (
          <>
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <span className="relative bg-card px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Or continue with
              </span>
            </div>

            <div className="flex flex-col gap-3 mt-4 items-center w-full">
              <div id="google-signin-button" className="w-full flex justify-center min-h-[44px]"></div>
              
              {!hasRealClientId && (
                <div className="w-full text-center">
                  <p className="text-[10px] text-muted-foreground mt-1 mb-3 bg-secondary/30 border border-border/40 p-2.5 rounded-xl text-left">
                    ℹ️ Real Google Sign-In requires your client ID. To test Google Auth instantly without setup, click the demo button below:
                  </p>
                  <button
                    onClick={handleSimulatedGoogleLogin}
                    className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-border bg-card py-2.5 text-xs font-bold text-foreground hover:bg-secondary transition-all hover:scale-[1.01]"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    Continue with Google (Demo Simulation)
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        <p className="mt-6 text-[10px] text-center text-muted-foreground">
          By signing in, you agree to the CivicFix Terms of Service and Privacy Policy. All mock actions are audited inside browser Local Storage.
        </p>
      </motion.div>
    </div>
  );
}
