'use client';

import React, { useState } from 'react';
import { useApp, Issue } from '../../context/AppContext';
import { 
  ClipboardList, AlertTriangle, ShieldCheck, 
  MapPin, CheckCircle2, XCircle, UserPlus, 
  TrendingUp, RefreshCw, Eye, Camera, Upload, Trash2
} from 'lucide-react';

export default function OfficerDashboard() {
  const { issues, currentUser, assignOfficer, resolveIssue, rejectIssue } = useApp();

  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [fieldEngineer, setFieldEngineer] = useState('Engineer Suresh Deshpande');
  const [completionPhoto, setCompletionPhoto] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const [selectedDept, setSelectedDept] = useState<string>('All');

  // Filter issues corresponding to the selected department
  const officerIssues = issues.filter(iss => {
    if (selectedDept === 'All') return true;
    return iss.department === selectedDept;
  });

  // AI Priority Queue: Sort issues by priority logic
  // Impact Score = Upvotes + Severity Weight (Critical=100, High=50, Medium=20, Low=5)
  const getImpactScore = (iss: Issue) => {
    const weights = { Critical: 100, High: 50, Medium: 20, Low: 5 };
    return iss.upvotes + weights[iss.severity];
  };

  const priorityQueue = [...officerIssues].sort((a, b) => {
    if (a.status === 'Solved' && b.status !== 'Solved') return 1;
    if (b.status === 'Solved' && a.status !== 'Solved') return -1;
    return getImpactScore(b) - getImpactScore(a);
  });

  const activeIssue = issues.find(i => i.id === selectedIssueId);

  // Start Camera viewfinder
  const startCamera = async () => {
    try {
      setCameraActive(true);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 640, height: 480 }
      });
      setStream(mediaStream);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Camera access denied or not available. Please upload a file instead.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCompletionPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      const cleanStreetUnsplash = 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=400';

      if (file.size < 800000) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setCompletionPhoto(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setCompletionPhoto(cleanStreetUnsplash);
      }
    }
  };

  // Handle Mark Resolved
  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssueId) return;

    const resolvedImg = completionPhoto || 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=400';
    resolveIssue(selectedIssueId, resolvedImg);
    setCompletionPhoto(null);
    alert('Complaint marked resolved. Citizen notified via simulated SMS and awarded 200 bonus points!');
  };

  // Handle Rejection
  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssueId || !rejectReason) return;

    rejectIssue(selectedIssueId, rejectReason);
    setShowRejectForm(false);
    setRejectReason('');
  };

  const severityColors = {
    Critical: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    High: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    Medium: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Low: 'bg-slate-500/10 text-muted-foreground border-border'
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 font-sans text-left">
      
      {/* Welcome Banner */}
      <div className="rounded-3xl border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-xl font-bold text-foreground">Officer Console: {currentUser?.name || 'Officer Amit Patel'}</h2>
          <p className="text-xs text-muted-foreground mb-3">Default Department: {currentUser?.department || 'Public Works Department (PWD)'}</p>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold text-muted-foreground uppercase">Viewing Dept:</span>
            <select
              value={selectedDept}
              onChange={e => setSelectedDept(e.target.value)}
              className="rounded-xl border border-border bg-secondary py-1 px-2.5 text-xs text-foreground font-bold focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
            >
              <option value="All">All Departments</option>
              <option value="Public Works Department (PWD)">Public Works Department (PWD)</option>
              <option value="Forest & Parks Department">Forest & Parks Department</option>
              <option value="Solid Waste Management">Solid Waste Management</option>
              <option value="Water Supply & Sewerage Board">Water Supply & Sewerage Board</option>
              <option value="Power & Electricity Board">Power & Electricity Board</option>
              <option value="Municipal Planning Authority">Municipal Planning Authority</option>
              <option value="Animal Husbandry & Veterinary">Animal Husbandry & Veterinary</option>
              <option value="Storm Water Drains Division">Storm Water Drains Division</option>
              <option value="Traffic Police Division">Traffic Police Division</option>
            </select>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="rounded-2xl bg-secondary/50 border border-border px-4 py-2.5 text-center">
            <span className="text-[10px] font-bold text-muted-foreground uppercase block">Pending Tasks</span>
            <span className="text-xl font-extrabold text-primary">
              {officerIssues.filter(i => i.status === 'Pending' || i.status === 'Assigned').length}
            </span>
          </div>
          <div className="rounded-2xl bg-secondary/50 border border-border px-4 py-2.5 text-center">
            <span className="text-[10px] font-bold text-muted-foreground uppercase block">Resolved SLA</span>
            <span className="text-xl font-extrabold text-emerald-500">
              {officerIssues.filter(i => i.status === 'Solved').length}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        
        {/* Left Side: AI Priority Queue (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary animate-pulse" />
              AI Priority Dispatch Queue
            </h3>
            <span className="text-[10px] text-muted-foreground font-semibold uppercase">Auto-Sorted by Impact Score</span>
          </div>

          <div className="flex flex-col gap-3">
            {priorityQueue.map(issue => {
              const score = getImpactScore(issue);
              const isSelected = selectedIssueId === issue.id;

              return (
                <button
                  key={issue.id}
                  onClick={() => {
                    setSelectedIssueId(issue.id);
                    setShowRejectForm(false);
                  }}
                  className={`w-full text-left rounded-3xl border p-4 flex gap-4 transition-all hover:scale-[1.005] ${
                    isSelected
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                      : 'border-border bg-card hover:border-muted-foreground/35'
                  }`}
                >
                  {/* Image Thumb */}
                  <div className="h-16 w-20 rounded-2xl overflow-hidden shrink-0 border border-border bg-black">
                    <img 
                      src={issue.beforeImageUrl} 
                      alt={issue.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="text-[9px] font-extrabold uppercase text-muted-foreground truncate">{issue.category}</span>
                        <span className={`inline-flex items-center rounded-full border px-2 py-0.2 text-[8px] font-extrabold ${severityColors[issue.severity]}`}>
                          Priority Score: {score} ({issue.severity})
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-foreground truncate leading-tight">{issue.title}</h4>
                      <p className="text-[10.5px] text-muted-foreground truncate flex items-center gap-0.5 mt-0.5"><MapPin className="h-3 w-3 shrink-0" />{issue.address}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-border/50 pt-2.5 mt-2.5 text-[9px] font-bold text-muted-foreground">
                      <span>Ref Ticket ID: #{issue.id.substr(-6)}</span>
                      <span className={`px-2 py-0.5 rounded-full ${
                        issue.status === 'Solved' ? 'bg-emerald-500/10 text-emerald-500' :
                        issue.status === 'Assigned' ? 'bg-primary/10 text-primary' : 'bg-amber-500/10 text-amber-500'
                      }`}>{issue.status}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Resolve/Action Console (5 cols) */}
        <div className="lg:col-span-5">
          {activeIssue ? (
            <div className="rounded-3xl border border-border bg-card p-5 space-y-6">
              
              {/* Selected header details */}
              <div className="border-b border-border pb-4 text-left">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-extrabold text-muted-foreground uppercase">Ticket Action Center</span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                    activeIssue.status === 'Solved' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-primary/10 border-primary/20 text-primary'
                  }`}>
                    {activeIssue.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-foreground leading-snug">{activeIssue.title}</h3>
                <p className="text-[11px] text-muted-foreground mt-1.5 leading-normal">{activeIssue.description}</p>
              </div>

              {/* Action Forms */}
              {activeIssue.status !== 'Solved' && activeIssue.status !== 'Rejected' ? (
                <div className="space-y-4">
                  
                  {/* Dispatch Engineer */}
                  {activeIssue.status === 'Pending' && (
                    <div className="rounded-2xl border border-border bg-secondary/20 p-4 space-y-3">
                      <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <UserPlus className="h-4 w-4 text-primary" />
                        1. Dispatch Field Engineer
                      </h4>
                      <div className="flex gap-2">
                        <select
                          value={fieldEngineer}
                          onChange={e => setFieldEngineer(e.target.value)}
                          className="flex-1 rounded-xl border border-border bg-secondary/50 py-1.5 px-2 text-xs text-foreground focus:outline-none font-semibold"
                        >
                          <option value="Engineer Suresh Deshpande">Engineer Suresh Deshpande</option>
                          <option value="Technician Ramesh Patil">Technician Ramesh Patil</option>
                          <option value="Supervisor Anil Kadam">Supervisor Anil Kadam</option>
                        </select>
                        <button
                          onClick={() => assignOfficer(activeIssue.id, fieldEngineer)}
                          className="rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
                        >
                          Dispatch
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Mark Solved with Completion photo */}
                  <form onSubmit={handleResolveSubmit} className="rounded-2xl border border-emerald-500/10 bg-emerald-500/5 p-4 space-y-3">
                    <h4 className="text-xs font-bold text-emerald-500 flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4" />
                      Close & Mark Solved
                    </h4>
                    <p className="text-[10px] text-muted-foreground leading-normal">
                      Assigning is done. Upload verified resolution photos of repair patch/cleanup to notify the reporter.
                    </p>

                    {!completionPhoto ? (
                      <div className="space-y-3">
                        <div className="border-2 border-dashed border-emerald-500/20 rounded-xl p-6 text-center flex flex-col items-center justify-center bg-emerald-500/5 relative group hover:border-emerald-500/40 transition-all cursor-pointer">
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <div className="rounded-full bg-emerald-500/10 p-3 text-emerald-500 mb-2">
                            <Upload className="h-5 w-5" />
                          </div>
                          <h5 className="text-[11px] font-bold text-foreground">Upload Resolution Photo</h5>
                          <p className="text-[9px] text-muted-foreground mt-0.5">Drag & drop or browse</p>
                        </div>

                        <button
                          type="button"
                          onClick={startCamera}
                          className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition-all shadow-md shadow-emerald-500/10"
                        >
                          <Camera className="h-4 w-4" />
                          Capture Photo with Camera
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="rounded-xl overflow-hidden border border-emerald-500/20 aspect-video relative">
                          <img 
                            src={completionPhoto} 
                            alt="Resolution fix proof" 
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setCompletionPhoto(null)}
                            className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-rose-600 transition-all"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          type="submit"
                          className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 transition-all shadow-md shadow-emerald-500/10"
                        >
                          Submit Proof & Close Ticket
                        </button>
                      </div>
                    )}

                    {/* Camera Viewfinder Overlay */}
                    {cameraActive && (
                      <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
                        <div className="bg-zinc-900 border border-border rounded-3xl w-full max-w-lg p-5 flex flex-col items-center shadow-2xl relative">
                          <div className="flex items-center justify-between w-full mb-3 border-b border-border/50 pb-2">
                            <h3 className="text-xs font-extrabold text-foreground uppercase tracking-widest flex items-center gap-1.5 text-emerald-500">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                              </span>
                              Officer Work Viewfinder
                            </h3>
                            <button type="button" onClick={stopCamera} className="text-xs font-bold text-muted-foreground hover:text-foreground">Close</button>
                          </div>
                          
                          <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black border border-border relative">
                            <video 
                              ref={videoRef} 
                              autoPlay 
                              playsInline 
                              muted 
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="flex gap-3 w-full mt-4">
                            <button
                              type="button"
                              onClick={capturePhoto}
                              className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-all shadow-md text-center"
                            >
                              Capture Fix Photo
                            </button>
                            <button
                              type="button"
                              onClick={stopCamera}
                              className="px-4 py-2.5 rounded-xl bg-secondary text-foreground text-xs font-bold hover:bg-muted transition-all border border-border text-center"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </form>

                  {/* Rejection / Duplicity handler */}
                  {!showRejectForm ? (
                    <button
                      onClick={() => setShowRejectForm(true)}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary/30 py-2 text-xs font-bold text-rose-500 hover:bg-rose-500/5 hover:border-rose-500/20 transition-all"
                    >
                      <XCircle className="h-4 w-4" /> Reject/Close Complaint
                    </button>
                  ) : (
                    <form onSubmit={handleRejectSubmit} className="rounded-2xl border border-rose-500/15 bg-rose-500/5 p-4 space-y-3">
                      <h4 className="text-xs font-bold text-rose-500">Rejection Details</h4>
                      <textarea
                        required
                        rows={2}
                        placeholder="State reason: Duplicate, fake photo, or out of ward jurisdiction."
                        value={rejectReason}
                        onChange={e => setRejectReason(e.target.value)}
                        className="w-full rounded-xl border border-border bg-secondary/50 py-1.5 px-3.5 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-rose-500/20 transition-all leading-normal"
                      ></textarea>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setShowRejectForm(false)}
                          className="flex-1 rounded-xl border border-border bg-secondary py-1.5 text-xs font-bold text-foreground"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 rounded-xl bg-rose-500 py-1.5 text-xs font-bold text-white hover:bg-rose-600 transition-all"
                        >
                          Confirm Rejection
                        </button>
                      </div>
                    </form>
                  )}

                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-secondary/30 p-4 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
                  <h4 className="text-xs font-bold text-foreground">Complaint is Closed</h4>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {activeIssue.status === 'Solved' 
                      ? 'The issue has been successfully resolved and resolution proof is registered.' 
                      : `The ticket was rejected: "${activeIssue.rejectionReason}"`}
                  </p>
                </div>
              )}

            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center h-full flex flex-col items-center justify-center min-h-[300px]">
              <ClipboardList className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <h4 className="text-sm font-bold text-foreground">No Ticket Selected</h4>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                Select a ticket from the priority dispatch list to assign workers, upload repair proofs, or audit complaint files.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
