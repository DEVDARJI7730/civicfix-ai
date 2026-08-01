'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApp, Issue } from '../../context/AppContext';
import { 
  ThumbsUp, MessageSquare, Share2, 
  MapPin, CheckCircle, Clock, User,
  PlusCircle, RefreshCw, Send, Users, AlertTriangle
} from 'lucide-react';

function CommunityContent() {
  const searchParams = useSearchParams();
  const targetIssueId = searchParams.get('issue');

  const { issues, currentUser, upvoteIssue, addComment, volunteerForIssue, rejectIssue } = useApp();

  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null);

  // Focus on specific issue if query param is set
  useEffect(() => {
    if (targetIssueId) {
      setActiveIssueId(targetIssueId);
    }
  }, [targetIssueId]);

  // Filter feed issues
  const filteredFeed = issues.filter(iss => {
    if (selectedCategory !== 'All' && iss.category !== selectedCategory) return false;
    return true;
  });

  const handleSendComment = (issueId: string) => {
    const text = commentInputs[issueId]?.trim();
    if (!text) return;

    addComment(issueId, text);
    setCommentInputs({
      ...commentInputs,
      [issueId]: ''
    });
  };

  const statusColors = {
    Pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Assigned: 'bg-primary/10 text-primary border-primary/20',
    Solved: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    Rejected: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8 font-sans text-left">
      <div className="mb-8">
        <h2 className="text-2xl font-extrabold text-foreground">Community Discussion Hub</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Upvote active reports to escalate priority weights, join conversation threads, or volunteer for local cleanup drives.
        </p>
      </div>

      {/* Categories filter tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-4 mb-6">
        {['All', 'Pothole', 'Garbage Collection', 'Broken Streetlight', 'Water Leakage', 'Sewage Overflow', 'Waterlogging'].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`py-1.5 px-3.5 rounded-full border text-xs font-bold transition-all ${
              selectedCategory === cat
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Feed List */}
      <div className="space-y-6">
        {filteredFeed.length === 0 ? (
          <div className="text-center py-12 rounded-3xl border border-dashed border-border bg-card">
            <p className="text-sm text-muted-foreground">No reports found in this category.</p>
          </div>
        ) : (
          filteredFeed.map(issue => {
            const hasUpvoted = currentUser ? issue.upvotedBy.includes(currentUser.email) : false;
            const hasVolunteered = currentUser ? issue.volunteers.includes(currentUser.email) : false;
            const isTargeted = activeIssueId === issue.id;

            return (
              <div 
                key={issue.id} 
                className={`rounded-3xl border bg-card p-5 sm:p-6 transition-all ${
                  isTargeted 
                    ? 'border-primary shadow-lg ring-1 ring-primary/20 scale-[1.01]' 
                    : 'border-border hover:border-muted-foreground/30'
                }`}
              >
                {/* Header info */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={issue.reporterAvatar} 
                      alt={issue.reporterName} 
                      className="h-10 w-10 rounded-xl object-cover bg-secondary border border-border"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-foreground">{issue.reporterName}</h4>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <span>Reported in {issue.ward}</span>
                        <span>•</span>
                        <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 text-right">
                    <span className="text-[9px] font-extrabold uppercase text-primary tracking-wide">
                      {issue.category}
                    </span>
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[8px] font-extrabold ${statusColors[issue.status]}`}>
                      {issue.status}
                    </span>
                  </div>
                </div>

                {/* Body Details */}
                <div className="mt-4 space-y-3">
                  <h3 className="text-base font-bold text-foreground leading-tight">{issue.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">{issue.description}</p>
                  
                  <div className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1 bg-secondary/30 p-2 rounded-xl border border-border/50">
                    <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>{issue.address}</span>
                  </div>

                  {/* Incident Photo display */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                    <div className="rounded-2xl border border-border overflow-hidden bg-black aspect-video relative">
                      <img 
                        src={issue.beforeImageUrl} 
                        alt="Before fix"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/60 px-2 py-1 text-[9px] font-bold text-white uppercase">
                        Before (Filed)
                      </span>
                    </div>

                    {issue.status === 'Solved' && issue.afterImageUrl && (
                      <div className="rounded-2xl border border-emerald-500/20 overflow-hidden bg-black aspect-video relative">
                        <img 
                          src={issue.afterImageUrl} 
                          alt="After fix"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-emerald-500 px-2 py-1 text-[9px] font-bold text-white uppercase">
                          After (Resolved)
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Discussion Comments Section */}
                <div className="mt-6 border-t border-border pt-4">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-3">
                    Comments & Resolution logs ({issue.comments.length})
                  </span>

                  <div className="space-y-3 max-h-48 overflow-y-auto mb-4 pr-1">
                    {issue.comments.map(c => (
                      <div key={c.id} className="rounded-xl bg-secondary/30 border border-border p-2.5 text-[11px] leading-relaxed">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <div className="flex items-center gap-1.5 font-bold text-foreground">
                            <span className="line-clamp-1">{c.userName}</span>
                            <span className={`px-1.5 py-0.2 rounded text-[8px] uppercase ${
                              c.userRole === 'Citizen' ? 'bg-secondary text-muted-foreground' : 'bg-primary/10 text-primary font-extrabold'
                            }`}>
                              {c.userRole}
                            </span>
                          </div>
                          <span className="text-[9px] font-normal text-muted-foreground shrink-0">
                            {new Date(c.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-muted-foreground">{c.text}</p>
                      </div>
                    ))}
                    {issue.comments.length === 0 && (
                      <p className="text-xs text-muted-foreground italic py-1">No comments posted yet. Start the conversation!</p>
                    )}
                  </div>

                  {currentUser && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write a comment..."
                        value={commentInputs[issue.id] || ''}
                        onChange={e => setCommentInputs({ ...commentInputs, [issue.id]: e.target.value })}
                        onKeyDown={e => e.key === 'Enter' && handleSendComment(issue.id)}
                        className="flex-1 rounded-xl border border-border bg-secondary/50 py-1.5 px-3.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
                      />
                      <button
                        onClick={() => handleSendComment(issue.id)}
                        className="rounded-xl bg-primary p-2 text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Footer buttons / interactions */}
                <div className="mt-4 border-t border-border pt-4 flex flex-wrap gap-3 items-center justify-between text-[11px] font-bold">
                  
                  {/* Left: Upvotes & Comments counts */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => upvoteIssue(issue.id)}
                      className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition-all ${
                        hasUpvoted 
                          ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary/20' 
                          : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
                      }`}
                    >
                      <ThumbsUp className={`h-3.5 w-3.5 ${hasUpvoted ? 'fill-primary text-primary' : ''}`} />
                      <span>{issue.upvotes} Upvotes</span>
                    </button>

                    <button
                      onClick={() => document.getElementById(`notif-c-${issue.id}`)?.scrollIntoView({ behavior: 'smooth' })}
                      className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>{issue.comments.length} Comments</span>
                    </button>
                  </div>

                  {/* Right: Volunteer & Share buttons */}
                  <div className="flex gap-2">
                    {/* Volunteer Option (only if not resolved yet) */}
                    {issue.status !== 'Solved' && (
                      <button
                        onClick={() => volunteerForIssue(issue.id)}
                        className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition-all ${
                          hasVolunteered
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/20'
                            : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
                        }`}
                      >
                        <Users className="h-3.5 w-3.5" />
                        <span>
                          {hasVolunteered ? 'Volunteering' : 'Volunteer'} ({issue.volunteers.length})
                        </span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.origin + `/community?issue=${issue.id}`);
                        alert('Link copied to clipboard!');
                      }}
                      className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
                      title="Share Link"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                </div>

              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function CommunityPage() {
  return (
    <Suspense 
      fallback={
        <div className="flex-1 flex flex-col items-center justify-center p-8 font-sans">
          <RefreshCw className="h-8 w-8 animate-spin text-primary mb-2" />
          <span className="text-xs text-muted-foreground font-semibold">Loading Community Feed...</span>
        </div>
      }
    >
      <CommunityContent />
    </Suspense>
  );
}
