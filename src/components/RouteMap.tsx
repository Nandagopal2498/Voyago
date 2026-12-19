import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ItineraryDay } from '../types/voyago';

export const DAY_COLORS = ['#005C55', '#EA580C', '#2563EB', '#9333EA', '#15803D'];

interface RouteMapProps {
  days: ItineraryDay[];
  activeDay?: number | 'packing';
  selectedActivityId?: string | null;
  onSelectDay?: (dayNumber: number) => void;
}

export function RouteMap({
  days,
  activeDay,
  selectedActivityId,
  onSelectDay,
}: RouteMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        zoomControl: true,
        scrollWheelZoom: false,
      }).setView([35.0116, 135.7681], 12);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;

    map.eachLayer((layer) => {
      if (
        layer instanceof L.Marker ||
        layer instanceof L.CircleMarker ||
        layer instanceof L.Polyline
      ) {
        map.removeLayer(layer);
      }
    });
    markersRef.current = {};

    const points: [number, number][] = [];
    const seenCoords: Record<string, number> = {};

    days.forEach((day, dIdx) => {
      if (typeof activeDay === 'number' && day.dayNumber !== activeDay) return;
      const color = DAY_COLORS[dIdx % DAY_COLORS.length];
      const isCurrentDay = activeDay === day.dayNumber;
      const dayPoints: [number, number][] = [];

      day.activities.forEach((act, aIdx) => {
        if (typeof act.lat === 'number' && typeof act.lng === 'number') {
          const coordKey = `${act.lat.toFixed(3)},${act.lng.toFixed(3)}`;
          const count = seenCoords[coordKey] || 0;
          seenCoords[coordKey] = count + 1;

          // Offset close/overlapping coordinates so every pin is clearly separated
          const angle = count * 1.4;
          const offset = count === 0 ? 0 : 0.0025 * Math.ceil(count / 2);
          const lat = act.lat + Math.sin(angle) * offset;
          const lng = act.lng + Math.cos(angle) * offset;

          const latlng: [number, number] = [lat, lng];
          points.push(latlng);
          dayPoints.push(latlng);

          const isSelected = selectedActivityId === act.id;
          const size = isSelected ? 30 : 24;

          const icon = L.divIcon({
            className: 'voyago-map-pin',
            html: `<div style="background:${color};color:#fff;width:${size}px;height:${size}px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font-family:'Red Hat Mono',monospace;font-size:${isSelected ? 12 : 11}px;font-weight:700;border:${isSelected ? '3px solid #FD651E' : '2px solid #fff'};box-shadow:0 2px 6px rgba(0,0,0,0.35);transition:all 0.15s;">${aIdx + 1}</div>`,
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
          });

          const marker = L.marker(latlng, {
            icon,
            zIndexOffset: isSelected ? 1000 : isCurrentDay ? 500 : 0,
          }).addTo(map);
          marker.bindPopup(`<strong>${act.title}</strong><br/>Day ${day.dayNumber} · Stop ${aIdx + 1}`);
          marker.on('click', () => onSelectDay?.(day.dayNumber));
          markersRef.current[act.id] = marker;
        }
      });

      if (dayPoints.length > 1) {
        L.polyline(dayPoints, {
          color,
          weight: 3,
          opacity: 0.75,
          dashArray: '6 6',
        }).addTo(map);
      }
    });

    if (selectedActivityId && markersRef.current[selectedActivityId]) {
      markersRef.current[selectedActivityId].openPopup();
    } else if (points.length > 0) {
      map.fitBounds(L.latLngBounds(points), { padding: [30, 30], maxZoom: 14 });
    }
    const tid = setTimeout(() => {
      map.invalidateSize();
    }, 100);
    return () => clearTimeout(tid);
  }, [days, activeDay, selectedActivityId, onSelectDay]);

  return (
    <div
      ref={mapContainerRef}
      className="h-64 w-full rounded-2xl overflow-hidden border border-[var(--color-outline-subtle)] z-10"
    />
  );
}
