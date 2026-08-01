'use client';

import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Issue } from '../context/AppContext';
import { IndianRupee, Clock, MapPin, Compass, Layers, Globe } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

interface LeafletMapProps {
  issues: Issue[];
  center: [number, number];
  zoom: number;
  activeCity?: string;
}

// Helper component to handle center changes programmatically
function ChangeMapView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function LeafletMap({ issues, center, zoom, activeCity = 'Mumbai' }: LeafletMapProps) {
  const [mapType, setMapType] = useState<'m' | 's'>('m'); // 'm' = roadmap, 's' = satellite

  // Custom glowing divIcon generators based on issue priority & status
  const getMarkerIcon = (issue: Issue) => {
    let color = 'bg-primary border-primary';
    let pulseClass = 'animate-ping bg-primary/40';

    if (issue.status === 'Solved') {
      color = 'bg-emerald-500 border-emerald-500';
      pulseClass = 'bg-emerald-500/20'; // no pulse for solved
    } else if (issue.severity === 'Critical') {
      color = 'bg-rose-500 border-rose-500';
      pulseClass = 'animate-ping bg-rose-500/40';
    } else if (issue.severity === 'High') {
      color = 'bg-orange-500 border-orange-500';
      pulseClass = 'animate-ping bg-orange-500/40';
    } else if (issue.severity === 'Medium') {
      color = 'bg-amber-500 border-amber-500';
      pulseClass = 'animate-ping bg-amber-500/40';
    }

    return L.divIcon({
      html: `
        <div class="relative flex h-5 w-5 items-center justify-center">
          <span class="absolute inline-flex h-full w-full rounded-full ${pulseClass} opacity-75"></span>
          <span class="relative inline-flex rounded-full h-3 w-3 border-2 border-white dark:border-zinc-950 ${color}"></span>
        </div>
      `,
      className: 'custom-div-icon',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
  };

  // Google Maps Public Tile Servers
  // lyrs=m = roadmap
  // lyrs=y = hybrid satellite
  const googleTileUrl = mapType === 'm'
    ? 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}'
    : 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}';

  return (
    <div className="w-full h-full min-h-[500px] bg-zinc-950 rounded-3xl border border-border p-4 relative overflow-hidden flex flex-col font-sans select-none shadow-2xl">
      
      {/* HUD Header */}
      <div className="flex items-center justify-between border-b border-border/50 pb-3 mb-4 z-20">
        <div className="flex items-center gap-2">
          <Compass className="h-4.5 w-4.5 text-primary animate-spin" />
          <span className="text-xs font-bold text-foreground tracking-widest uppercase">Google Maps in Leaflet ({activeCity})</span>
        </div>
        
        {/* Toggle between Road Map & Satellite View */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMapType('m')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border transition-all ${
              mapType === 'm'
                ? 'bg-primary/10 border-primary/30 text-primary'
                : 'bg-secondary/40 border-border/50 text-muted-foreground hover:text-foreground'
            }`}
          >
            <Layers className="h-3 w-3" />
            Road Map
          </button>
          <button
            onClick={() => setMapType('s')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border transition-all ${
              mapType === 's'
                ? 'bg-primary/10 border-primary/30 text-primary'
                : 'bg-secondary/40 border-border/50 text-muted-foreground hover:text-foreground'
            }`}
          >
            <Globe className="h-3 w-3" />
            Satellite View
          </button>
        </div>
      </div>

      {/* Map Content Canvas */}
      <div className="flex-1 relative rounded-2xl border border-border/50 overflow-hidden bg-zinc-900 flex flex-col">
        <MapContainer 
          center={center} 
          zoom={zoom} 
          scrollWheelZoom={true} // Enable mouse scroll wheel zoom directly!
          className="w-full h-full z-10"
          style={{ height: '100%', width: '100%', minHeight: '440px' }}
        >
          <TileLayer
            attribution='&copy; Google Maps'
            url={googleTileUrl}
          />
          <ChangeMapView center={center} zoom={zoom} />
          {issues.map(issue => (
            <Marker
              key={issue.id}
              position={[issue.lat, issue.lng]}
              icon={getMarkerIcon(issue)}
            >
              <Popup className="custom-leaflet-popup">
                <div className="p-2 min-w-[240px] text-left">
                  <div className="flex items-start justify-between gap-4 border-b border-border/50 pb-2 mb-2">
                    <div>
                      <span className="text-[9px] font-extrabold uppercase text-primary tracking-wide">
                        {issue.category} • {issue.city || 'Mumbai'}
                      </span>
                      <h4 className="text-xs font-bold text-foreground leading-tight mt-0.5">
                        {issue.title}
                      </h4>
                    </div>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 border bg-primary/10 border-primary/20 text-primary">
                      {issue.status}
                    </span>
                  </div>

                  <p className="text-[10px] text-muted-foreground leading-relaxed line-clamp-3">
                    {issue.description}
                  </p>

                  <a 
                    href={`https://www.google.com/maps/search/?api=1&query=${issue.lat},${issue.lng}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 bg-secondary/40 hover:bg-primary/10 hover:text-primary rounded-lg p-1.5 mt-3 text-[9px] text-muted-foreground border border-border/30 transition-all cursor-pointer"
                    title="Click to open in Google Maps"
                  >
                    <MapPin className="h-3 w-3 text-primary shrink-0" />
                    <span className="truncate flex-1">{issue.address}</span>
                    <span className="text-[8px] text-primary shrink-0 opacity-70">↗</span>
                  </a>

                  <div className="mt-3 flex items-center justify-between text-[9px] font-bold text-muted-foreground border-t border-border/50 pt-2">
                    <span className="flex items-center gap-0.5"><IndianRupee className="h-3.5 w-3.5" />{issue.estimatedCost.toLocaleString('en-IN')}</span>
                    <span className="flex items-center gap-0.5"><Clock className="h-3.5 w-3.5" />{issue.estimatedTime}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Footer calibration details */}
      <div className="mt-3 border-t border-border/40 pt-2.5 flex items-center justify-between text-[9px] text-muted-foreground font-mono">
        <span>STATUS: LIVE STREAMING</span>
        <span>ENGINE: LEAFLET INTEGRATED GOOGLE TILES (SCROLL ZOOM ENABLED)</span>
      </div>

    </div>
  );
}
