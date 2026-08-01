'use client';

import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, LineChart, Line,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  BarChart3, TrendingUp, ShieldAlert, Sparkles, 
  Award, RefreshCw, Calendar, ArrowUpRight 
} from 'lucide-react';

export default function Analytics() {
  const { issues } = useApp();

  // Metrics derivation
  const totalIssues = issues.length;
  const solvedIssues = issues.filter(i => i.status === 'Solved').length;
  const pendingIssues = issues.filter(i => i.status === 'Pending').length;
  
  // Calculate City Health Score: (solved / total) * 100
  const cityHealthScore = totalIssues > 0 ? Math.round((solvedIssues / totalIssues) * 100) : 85;

  // Chart 1: Monthly Complaint Trends (Simulated over last 6 months)
  const monthlyTrendsData = [
    { month: 'Feb', Potholes: 45, Garbage: 60, Lights: 30 },
    { month: 'Mar', Potholes: 55, Garbage: 75, Lights: 35 },
    { month: 'Apr', Potholes: 40, Garbage: 90, Lights: 25 },
    { month: 'May', Potholes: 75, Garbage: 110, Lights: 40 },
    { month: 'Jun', Potholes: 120, Garbage: 130, Lights: 55 },
    { month: 'Jul', Potholes: totalIssues * 4 + 80, Garbage: solvedIssues * 2 + 100, Lights: pendingIssues * 3 + 45 }
  ];

  // Chart 2: Department Resolution Efficiency (Avg resolution times in Hours)
  const departmentEfficiencyData = [
    { name: 'PWD', Hours: 22, Target: 24 },
    { name: 'Sanitation', Hours: 14, Target: 12 },
    { name: 'Electricity', Hours: 18, Target: 24 },
    { name: 'Water Board', Hours: 9, Target: 12 },
    { name: 'Planning', Hours: 48, Target: 48 }
  ];

  // Chart 3: Ward Comparison
  const wardComparisonData = [
    { name: 'Ward H-West', value: issues.filter(i => i.ward === 'Ward H-West').length + 8 },
    { name: 'Ward H-East', value: issues.filter(i => i.ward === 'Ward H-East').length + 3 },
    { name: 'Ward K-West', value: 6 },
    { name: 'Ward A', value: 4 }
  ];

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

  // AI insights ticker sentences
  const aiInsights = [
    `Ward H-West road damage has risen by 24% due to water Pipeline leaks. Recommends trench inspections before road overlays.`,
    `Sanitation solid waste clearance speed in Carter Road lags by 4 hours. Recommend adding 2 extra dump trucks to the morning queue.`,
    `Broken streetlights are clustered near Golibar Road sector. Safety index indicates lighting repairs will reduce nocturnal crime weights by 12%.`
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 font-sans text-left space-y-8">
      
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-foreground">City Analytics & Insights Console</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Monitor ward health indexes, department SLA response metrics, and AI recommendations.
        </p>
      </div>

      {/* Health Score Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* City Health Score Card */}
        <div className="rounded-3xl border border-border bg-card p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-emerald-500/5 blur-3xl"></div>
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">City Health Score</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-5xl font-extrabold text-emerald-500">{cityHealthScore}</span>
              <span className="text-sm font-bold text-muted-foreground">/100</span>
            </div>
            <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
              Based on the ratio of active resolved tickets to pending infrastructure complaints. 80+ indicates healthy municipal response loops.
            </p>
          </div>
          <div className="border-t border-border mt-6 pt-4 flex justify-between text-[10px] font-semibold text-muted-foreground">
            <span>Resolved: {solvedIssues}</span>
            <span>Pending: {pendingIssues}</span>
          </div>
        </div>

        {/* AI Recommendations Console */}
        <div className="lg:col-span-2 rounded-3xl border border-primary/20 bg-primary/5 p-6 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20 uppercase tracking-widest mb-3">
              <Sparkles className="h-3 w-3" /> AI Insights Advisor
            </span>
            <h3 className="text-base font-bold text-foreground">Predictive Maintenance Alerts</h3>
            
            <div className="mt-4 space-y-3">
              {aiInsights.map((insight, idx) => (
                <div key={idx} className="flex gap-2.5 items-start text-xs text-muted-foreground leading-relaxed">
                  <div className="rounded-full bg-primary/10 p-1 text-primary shrink-0 mt-0.5">
                    <ArrowUpRight className="h-3 w-3" />
                  </div>
                  <span>{insight}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-primary/10 mt-6 pt-4 text-[10px] text-primary font-bold">
            💡 Insights updated 5 minutes ago based on historical Mumbai monsoon registers.
          </div>
        </div>

      </div>

      {/* Recharts Grid (2 charts side-by-side) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        
        {/* Monthly trends chart */}
        <div className="rounded-3xl border border-border bg-card p-5 text-center">
          <div className="flex items-center justify-between mb-4 text-left">
            <div>
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Complaint Volume Trends</h4>
              <p className="text-[10px] text-muted-foreground">Monthly complaint distribution</p>
            </div>
            <Calendar className="h-4.5 w-4.5 text-muted-foreground" />
          </div>
          <div className="h-72 w-full text-xs font-semibold text-muted-foreground">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrendsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="month" stroke="#71717a" />
                <YAxis stroke="#71717a" />
                <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }} />
                <Legend />
                <Line type="monotone" dataKey="Potholes" stroke="#6366f1" strokeWidth={2} />
                <Line type="monotone" dataKey="Garbage" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="Lights" stroke="#f59e0b" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SLA response speed chart */}
        <div className="rounded-3xl border border-border bg-card p-5 text-center">
          <div className="flex items-center justify-between mb-4 text-left">
            <div>
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Department Resolution SLA</h4>
              <p className="text-[10px] text-muted-foreground">Avg resolution time (Hours) vs Target</p>
            </div>
            <BarChart3 className="h-4.5 w-4.5 text-muted-foreground" />
          </div>
          <div className="h-72 w-full text-xs font-semibold text-muted-foreground">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentEfficiencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="name" stroke="#71717a" />
                <YAxis stroke="#71717a" />
                <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="Hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Target" fill="#27272a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Bottom Grid: Ward comparison pie chart vs summary tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* Ward Distribution pie chart */}
        <div className="rounded-3xl border border-border bg-card p-5 text-center flex flex-col justify-between">
          <div className="text-left mb-4">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Ward Complaint Congestion</h4>
            <p className="text-[10px] text-muted-foreground">Distribution of active reports by ward</p>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={wardComparisonData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {wardComparisonData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 flex-wrap text-[10px] font-semibold text-muted-foreground">
            {wardComparisonData.map((entry, index) => (
              <span key={entry.name} className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full inline-block" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                {entry.name} ({entry.value})
              </span>
            ))}
          </div>
        </div>

        {/* Top issues list summary */}
        <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-5">
          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-4">Monthly City Health Indicators</h4>
          
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-muted-foreground">
              <thead className="text-[10px] uppercase font-bold text-muted-foreground border-b border-border">
                <tr>
                  <th className="pb-2">Indicator Area</th>
                  <th className="pb-2">Performance</th>
                  <th className="pb-2">Target</th>
                  <th className="pb-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50 font-medium text-foreground">
                <tr className="hover:bg-secondary/20">
                  <td className="py-3">Pothole Patching Accuracy</td>
                  <td className="py-3 text-emerald-500">94.2%</td>
                  <td className="py-3 text-muted-foreground">90%</td>
                  <td className="py-3 text-right text-emerald-500">Passed</td>
                </tr>
                <tr className="hover:bg-secondary/20">
                  <td className="py-3">Garbage Collection Daily Frequency</td>
                  <td className="py-3 text-rose-500">86.4%</td>
                  <td className="py-3 text-muted-foreground">95%</td>
                  <td className="py-3 text-right text-rose-500">Action Required</td>
                </tr>
                <tr className="hover:bg-secondary/20">
                  <td className="py-3">Streetlight Cable Replacement Loop</td>
                  <td className="py-3 text-emerald-500">92.0%</td>
                  <td className="py-3 text-muted-foreground">85%</td>
                  <td className="py-3 text-right text-emerald-500">Passed</td>
                </tr>
                <tr className="hover:bg-secondary/20">
                  <td className="py-3">Sewerage Desilting Progress (W-Monsoon)</td>
                  <td className="py-3 text-emerald-500">98.1%</td>
                  <td className="py-3 text-muted-foreground">90%</td>
                  <td className="py-3 text-right text-emerald-500">Passed</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
