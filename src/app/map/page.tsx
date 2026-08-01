'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useApp, Issue } from '../../context/AppContext';
import { 
  Search, SlidersHorizontal, MapPin, 
  ChevronRight, IndianRupee, Clock, RefreshCw 
} from 'lucide-react';

// Load Leaflet component dynamically to avoid SSR window errors
const LeafletMap = dynamic(() => import('../../components/LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full rounded-2xl border border-border bg-card flex flex-col items-center justify-center min-h-[400px]">
      <RefreshCw className="h-8 w-8 animate-spin text-primary mb-2" />
      <span className="text-xs text-muted-foreground font-semibold">Loading Geographical Engine...</span>
    </div>
  )
});

const CITY_CENTERS: Record<string, [number, number]> = {
  'Mumbai': [19.0607, 72.8362],
  'New Delhi': [28.6139, 77.2090],
  'Bengaluru': [12.9716, 77.5946],
  'Chennai': [13.0827, 80.2707],
  'Kolkata': [22.5726, 88.3639],
  'Pune': [18.5204, 73.8567],
  'Ahmedabad': [23.0225, 72.5714],
  'Surat': [21.1702, 72.8311],
  'Vadodara': [22.3072, 73.1812],
  'Jamnagar': [22.4707, 70.0577],
  'Rajkot': [22.3039, 70.8022],
  'Kadi': [23.29762, 72.33312]
};

export default function MapPage() {
  const { issues } = useApp();

  // Filters State
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [severity, setSeverity] = useState('All');
  const [ward, setWard] = useState('All');
  const [city, setCity] = useState('Mumbai');

  // Map Navigation State (default centered in Mumbai Bandra)
  const [mapCenter, setMapCenter] = useState<[number, number]>([19.0607, 72.8362]);
  const [mapZoom, setMapZoom] = useState(14);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

  // Apply filters
  const filteredIssues = issues.filter(iss => {
    const matchesSearch = iss.title.toLowerCase().includes(search.toLowerCase()) ||
                          iss.description.toLowerCase().includes(search.toLowerCase()) ||
                          iss.address.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || iss.category === category;
    const matchesStatus = status === 'All' || iss.status === status;
    const matchesSeverity = severity === 'All' || iss.severity === severity;
    const matchesWard = ward === 'All' || iss.ward === ward;
    const matchesCity = iss.city ? iss.city === city : city === 'Mumbai';

    return matchesSearch && matchesCategory && matchesStatus && matchesSeverity && matchesWard && matchesCity;
  });

  const selectIssueOnMap = (issue: Issue) => {
    setMapCenter([issue.lat, issue.lng]);
    setMapZoom(16);
    setSelectedIssueId(issue.id);
  };

  const statusColors = {
    Pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Assigned: 'bg-primary/10 text-primary border-primary/20',
    Solved: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    Rejected: 'bg-rose-500/10 text-rose-500 border-rose-500/20'
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden font-sans">
      
      {/* Left Sidebar: Filter Panel & Issue Feed (5 cols) */}
      <div className="w-full lg:w-96 border-r border-border bg-card flex flex-col shrink-0 h-1/2 lg:h-full text-left">
        
        {/* Filters Top Header */}
        <div className="p-4 border-b border-border space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search reports or wards..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border bg-secondary/50 py-2.0 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px]">
            {/* Category */}
            <div>
              <label className="font-bold text-muted-foreground uppercase mb-0.5 block">Category</label>
              <select 
                value={category} 
                onChange={e => setCategory(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 py-1.5 px-2 text-xs font-semibold focus:outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Pothole">Pothole</option>
                <option value="Garbage Collection">Garbage</option>
                <option value="Broken Streetlight">Streetlight</option>
                <option value="Water Leakage">Water Leak</option>
                <option value="Sewage Overflow">Sewage</option>
                <option value="Waterlogging">Waterlogging</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="font-bold text-muted-foreground uppercase mb-0.5 block">Status</label>
              <select 
                value={status} 
                onChange={e => setStatus(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 py-1.5 px-2 text-xs font-semibold focus:outline-none"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Assigned">Assigned</option>
                <option value="Solved">Solved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* Severity */}
            <div>
              <label className="font-bold text-muted-foreground uppercase mb-0.5 block">Severity</label>
              <select 
                value={severity} 
                onChange={e => setSeverity(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 py-1.5 px-2 text-xs font-semibold focus:outline-none"
              >
                <option value="All">All Severity</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* City */}
            <div>
              <label className="font-bold text-muted-foreground uppercase mb-0.5 block">City</label>
              <select 
                value={city} 
                onChange={e => {
                  const newCity = e.target.value;
                  setCity(newCity);
                  setWard('All'); // Reset ward filter on city change
                  const coords = CITY_CENTERS[newCity];
                  if (coords) {
                    setMapCenter(coords);
                  }
                }}
                className="w-full rounded-lg border border-border bg-secondary/40 py-1.5 px-2 text-xs font-semibold focus:outline-none"
              >
                <option value="Mumbai">Mumbai</option>
                <option value="New Delhi">New Delhi</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Chennai">Chennai</option>
                <option value="Kolkata">Kolkata</option>
                <option value="Pune">Pune</option>
                <option value="Ahmedabad">Ahmedabad</option>
                <option value="Surat">Surat</option>
                <option value="Vadodara">Vadodara</option>
                <option value="Jamnagar">Jamnagar</option>
                <option value="Rajkot">Rajkot</option>
                <option value="Kadi">Kadi</option>
              </select>
            </div>

            {/* Ward */}
            <div>
              <label className="font-bold text-muted-foreground uppercase mb-0.5 block">Ward</label>
              <select 
                value={ward} 
                onChange={e => setWard(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/40 py-1.5 px-2 text-xs font-semibold focus:outline-none"
              >
                <option value="All">All Wards</option>
                {city === 'Mumbai' && (
                  <>
                    <option value="Ward H-West">Ward H-West (Bandra)</option>
                    <option value="Ward H-East">Ward H-East (Santacruz)</option>
                    <option value="Ward K-West">Ward K-West (Andheri)</option>
                    <option value="Ward A">Ward A (Colaba)</option>
                  </>
                )}
                {city === 'New Delhi' && (
                  <>
                    <option value="Connaught Place">Connaught Place</option>
                    <option value="Karol Bagh">Karol Bagh</option>
                    <option value="Vasant Kunj">Vasant Kunj</option>
                    <option value="Rohini Sector 3">Rohini Sector 3</option>
                  </>
                )}
                {city === 'Bengaluru' && (
                  <>
                    <option value="Koramangala Ward">Koramangala Ward</option>
                    <option value="Indiranagar Ward">Indiranagar Ward</option>
                    <option value="Whitefield Sector">Whitefield Sector</option>
                    <option value="HSR Layout Ward">HSR Layout Ward</option>
                  </>
                )}
                {city === 'Chennai' && (
                  <>
                    <option value="Adyar Sector">Adyar Sector</option>
                    <option value="T. Nagar Ward">T. Nagar Ward</option>
                    <option value="Mylapore Ward">Mylapore Ward</option>
                    <option value="Velachery Sector">Velachery Sector</option>
                  </>
                )}
                {city === 'Kolkata' && (
                  <>
                    <option value="Salt Lake Sector V">Salt Lake Sector V</option>
                    <option value="Park Street Ward">Park Street Ward</option>
                    <option value="Howrah Zone">Howrah Zone</option>
                    <option value="Alipore Ward">Alipore Ward</option>
                  </>
                )}
                {city === 'Pune' && (
                  <>
                    <option value="Kothrud Ward">Kothrud Ward</option>
                    <option value="Viman Nagar Sector">Viman Nagar Sector</option>
                    <option value="Hinjewadi Phase 1">Hinjewadi Phase 1</option>
                    <option value="Shivaji Nagar Zone">Shivaji Nagar Zone</option>
                  </>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Issue Feed List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
            Active Records ({filteredIssues.length})
          </span>

          {filteredIssues.length === 0 ? (
            <p className="text-center text-xs text-muted-foreground py-8">No matching records found.</p>
          ) : (
            filteredIssues.map(issue => (
              <button
                key={issue.id}
                onClick={() => selectIssueOnMap(issue)}
                className={`w-full text-left rounded-2xl border p-3 flex gap-3 transition-all hover:scale-[1.01] ${
                  selectedIssueId === issue.id 
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/20' 
                    : 'border-border bg-secondary/20 hover:bg-secondary/40'
                }`}
              >
                {/* Photo Thumbnail */}
                <div className="h-14 w-18 rounded-xl overflow-hidden shrink-0 border border-border bg-black">
                  <img 
                    src={issue.beforeImageUrl} 
                    alt={issue.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-[9px] font-extrabold uppercase text-muted-foreground truncate">{issue.category}</span>
                    <span className={`inline-flex items-center rounded-full border px-1.5 py-0.2 text-[8px] font-bold ${statusColors[issue.status]}`}>
                      {issue.status}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-foreground truncate">{issue.title}</h4>
                  <p className="text-[10px] text-muted-foreground truncate flex items-center gap-0.5 mt-0.5">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {issue.address}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

      </div>

      {/* Right Side: Geolocation Leaflet Map container (7 cols) */}
      <div className="flex-1 h-1/2 lg:h-full min-h-[500px] lg:min-h-0 p-4 bg-background/50">
        <LeafletMap issues={filteredIssues} center={mapCenter} zoom={mapZoom} activeCity={city} />
      </div>

    </div>
  );
}
