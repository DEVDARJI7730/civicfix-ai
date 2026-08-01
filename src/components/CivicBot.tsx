'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { MessageSquare, X, Send, Bot, Sparkles, User, HelpCircle, Award, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  options?: { label: string; action: string }[];
  type?: 'info' | 'success' | 'general';
}

export default function CivicBot() {
  const { currentUser, issues, reportIssue } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Issue reporting wizard state
  const [wizardStep, setWizardStep] = useState<'idle' | 'desc' | 'addr'>('idle');
  const [wizardData, setWizardData] = useState<{ title: string; description: string; address: string; category: string }>({
    title: '',
    description: '',
    address: '',
    category: 'Potholes'
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Initial welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'bot',
          text: `Jai Hind! I am CivicBot, your AI Municipal Assistant. 🌟\n\nHow can I help you make our city better today?`,
          options: [
            { label: '📢 Report a New Issue', action: 'start-report' },
            { label: '💳 Check My Points & Wallet', action: 'check-points' },
            { label: '📋 View My Active Tickets', action: 'view-tickets' },
            { label: '❓ How do I earn badges?', action: 'badges-info' }
          ]
        }
      ]);
    }
  }, [messages]);

  const simulateBotResponse = (text: string, delay = 1000, options?: { label: string; action: string }[], type?: 'info' | 'success' | 'general') => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: 'bot',
          text,
          options,
          type
        }
      ]);
    }, delay);
  };

  const detectCategory = (description: string): string => {
    const text = description.toLowerCase();
    if (text.includes('pothole') || text.includes('road') || text.includes('cracks') || text.includes('tar')) {
      return 'Potholes';
    }
    if (text.includes('light') || text.includes('bulb') || text.includes('dark') || text.includes('streetlamp')) {
      return 'Streetlight';
    }
    if (text.includes('water') || text.includes('leak') || text.includes('drain') || text.includes('pipe') || text.includes('puddle') || text.includes('logging')) {
      return 'Waterlogging';
    }
    if (text.includes('sewage') || text.includes('overflow') || text.includes('smell') || text.includes('stink')) {
      return 'Sewage Overflow';
    }
    if (text.includes('garbage') || text.includes('waste') || text.includes('trash') || text.includes('dump') || text.includes('clean')) {
      return 'Garbage Dumping';
    }
    return 'Potholes'; // Fallback
  };

  const handleAction = (action: string) => {
    if (action === 'start-report') {
      setWizardStep('desc');
      simulateBotResponse(
        `Let's report a new issue! 📢\n\nPlease describe the issue briefly (for example, "pothole on MG road near station" or "broken streetlight on block C").`,
        800
      );
    } else if (action === 'check-points') {
      if (!currentUser) {
        simulateBotResponse(`Please sign in first to check your points balance.`, 600);
      } else {
        simulateBotResponse(
          `💳 Wallet Balance for ${currentUser.name}:\n\n• Available Points: ${currentUser.points} pts\n• Badges Earned: ${currentUser.badges.length > 0 ? currentUser.badges.join(', ') : 'No badges yet'}\n\nYou can redeem these points for bus passes, metro cards, and property tax rebates in the Rewards page!`,
          700,
          [{ label: '🎁 View Rewards Page', action: 'go-rewards' }],
          'info'
        );
      }
    } else if (action === 'view-tickets') {
      if (!currentUser) {
        simulateBotResponse(`Please sign in first to check your ticket history.`, 600);
      } else {
        const userIssues = issues.filter(i => i.reporterEmail === currentUser.email);
        if (userIssues.length === 0) {
          simulateBotResponse(`You haven't reported any issues yet! Click below to file your first complaint.`, 700, [
            { label: '📢 Report a New Issue', action: 'start-report' }
          ]);
        } else {
          const list = userIssues.map((iss, idx) => `${idx + 1}. [${iss.category}] - ${iss.address} (${iss.status})`).join('\n');
          simulateBotResponse(
            `📋 Here are your registered tickets:\n\n${list}\n\nOur field officers are dispatched according to density priorities.`,
            900,
            undefined,
            'info'
          );
        }
      }
    } else if (action === 'badges-info') {
      simulateBotResponse(
        `🏅 Earning Badges is easy!\n\n• **Quick Joiner**: Earned automatically on registering.\n• **First Responder**: Earned when you report your first resolved issue.\n• **Community Pillar**: Earned when you accumulate 500 points.\n\nEvery resolved ticket awards you 200 points directly into your wallet!`,
        850
      );
    } else if (action === 'go-rewards') {
      window.location.href = '/rewards';
    }
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userText = inputValue.trim();
    setMessages(prev => [...prev, { id: `user-${Date.now()}`, sender: 'user', text: userText }]);
    setInputValue('');

    // If wizard is active
    if (wizardStep === 'desc') {
      const detectedCat = detectCategory(userText);
      setWizardData(prev => ({
        ...prev,
        title: `${detectedCat} Complaint`,
        description: userText,
        category: detectedCat
      }));
      setWizardStep('addr');
      simulateBotResponse(
        `Detected Category: 🔍 **${detectedCat}**\n\nNow, please tell me the street address or location landmark where this issue is located.`,
        900
      );
    } else if (wizardStep === 'addr') {
      // Complete ticket creation
      const finalAddr = userText;
      const finalData = {
        ...wizardData,
        address: finalAddr
      };
      
      try {
        reportIssue(finalData);
        setWizardStep('idle');
        simulateBotResponse(
          `🎉 **Success! Your issue has been submitted!**\n\n• Ticket: ${finalData.title}\n• Address: ${finalData.address}\n• Status: Pending (AI Automated department routing active)\n\nWe have credited 20 points for your submission! You can view this ticket on your main dashboard now.`,
          1000,
          [
            { label: '📢 Report Another Issue', action: 'start-report' },
            { label: '📋 View Dashboard', action: 'go-dashboard' }
          ],
          'success'
        );
      } catch (err) {
        simulateBotResponse(`Oops, there was an issue filing your ticket. Let's try again.`, 600);
        setWizardStep('idle');
      }
    } else {
      // General conversation
      const query = userText.toLowerCase();
      if (query.includes('hello') || query.includes('hi') || query.includes('hey')) {
        simulateBotResponse(`Hello! How can I assist you with city reports today?`, 600);
      } else if (query.includes('points') || query.includes('wallet') || query.includes('points')) {
        handleAction('check-points');
      } else if (query.includes('report') || query.includes('complain') || query.includes('pothole')) {
        handleAction('start-report');
      } else if (query.includes('ticket') || query.includes('my reports')) {
        handleAction('view-tickets');
      } else {
        simulateBotResponse(
          `I'm here to help you report issues or check your account. Feel free to use the menu options below or describe an issue to report it!`,
          800,
          [
            { label: '📢 Report an Issue', action: 'start-report' },
            { label: '💳 Check Points Balance', action: 'check-points' }
          ]
        );
      }
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl hover:bg-primary/95 transition-all hover:scale-105 active:scale-95 group border border-primary/20"
          >
            <MessageSquare className="h-6 w-6 group-hover:rotate-6 transition-transform" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 text-[9px] text-white font-bold items-center justify-center">1</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ y: 80, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            className="w-[360px] h-[500px] rounded-3xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden backdrop-blur-md"
          >
            {/* Header */}
            <div className="bg-primary px-5 py-4 flex items-center justify-between text-primary-foreground relative">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white relative">
                  <Bot className="h-5 w-5" />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 border border-primary"></span>
                </div>
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-1">
                    CivicBot Assistant <Sparkles className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
                  </h3>
                  <p className="text-[10px] text-white/80 font-medium">Auto-routing queries instantly</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-all text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin scrollbar-thumb-secondary">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse text-right' : 'text-left'}`}
                >
                  <div
                    className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                      msg.sender === 'user'
                        ? 'bg-secondary text-foreground'
                        : 'bg-primary/10 text-primary border border-primary/20'
                    }`}
                  >
                    {msg.sender === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>

                  <div className="flex flex-col gap-1.5 max-w-[80%]">
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line border ${
                        msg.sender === 'user'
                          ? 'bg-primary text-primary-foreground border-primary'
                          : msg.type === 'success'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                          : msg.type === 'info'
                          ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                          : 'bg-secondary/40 text-foreground border-border'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/* Options list */}
                    {msg.options && (
                      <div className="flex flex-col gap-1.5 mt-1 align-start text-left">
                        {msg.options.map((opt, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleAction(opt.action)}
                            className="text-left w-full py-1.5 px-3 rounded-xl border border-border bg-card text-[11px] font-bold text-primary hover:bg-primary/5 hover:border-primary transition-all active:scale-[0.99]"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-2.5 text-left">
                  <div className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0 bg-primary/10 text-primary border border-primary/20">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="bg-secondary/40 border border-border rounded-2xl px-3.5 py-2.5 text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 border-t border-border bg-secondary/20 flex gap-2">
              <input
                type="text"
                placeholder={wizardStep !== 'idle' ? 'Typing report details...' : 'Ask CivicBot or describe an issue...'}
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 bg-card border border-border rounded-xl py-2 px-3 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all"
              />
              <button
                onClick={handleSendMessage}
                className="h-8.5 w-8.5 shrink-0 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/95 transition-all shadow shadow-primary/20"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
