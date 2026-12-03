'use client';

import 'leaflet/dist/leaflet.css';
import Link from 'next/link';
import { CircleMarker, LayersControl, MapContainer, Popup, TileLayer } from 'react-leaflet';
import { CABUYAO_BOUNDS, CABUYAO_CENTER } from '@/lib/utils/geo';
import { URGENCY_COLOR } from '@/lib/domain/urgency';
import { STATUS_COLOR } from '@/lib/domain/status';
import type { MapReport } from '@/lib/domain/report-types';
import { StatusBadge } from '@/components/tickets/StatusBadge';
import { UrgencyBadge } from '@/components/tickets/UrgencyBadge';

export default function HazardMap({ reports }: { reports: MapReport[] }) {
  return (
    <MapContainer
      center={[CABUYAO_CENTER.lat, CABUYAO_CENTER.lng]}
      zoom={13}
      minZoom={12}
      maxBounds={CABUYAO_BOUNDS}
      maxBoundsViscosity={1}
      className="h-[calc(100dvh-220px)] min-h-[420px] w-full"
    >
      <LayersControl position="topright">
        <LayersControl.BaseLayer checked name="Map">
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
        </LayersControl.BaseLayer>
        <LayersControl.BaseLayer name="Satellite">
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maxZoom={19}
            attribution="Tiles &copy; Esri, Maxar, Earthstar Geographics"
          />
        </LayersControl.BaseLayer>
      </LayersControl>

      {reports.map((r) => {
        if (r.latitude == null || r.longitude == null) return null;
        const resolved = r.status === 'Resolved';
        return (
          <CircleMarker
            key={r.id}
            center={[r.latitude, r.longitude]}
            radius={resolved ? 7 : 10}
            pathOptions={{
              color: STATUS_COLOR[r.status],
              weight: 3,
              fillColor: resolved ? STATUS_COLOR.Resolved : URGENCY_COLOR[r.urgency],
              fillOpacity: 1,
            }}
          >
            <Popup>
              <div className="space-y-2">
                <p className="font-mono text-xs text-slate-500">{r.ticket_code}</p>
                <p className="text-sm font-bold leading-snug text-slate-900">{r.title}</p>
                <p className="text-xs text-slate-600">{r.category}</p>
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge status={r.status} />
                  <UrgencyBadge urgency={r.urgency} />
                </div>
                <Link
                  href={`/reports/${r.ticket_code}`}
                  className="inline-block text-sm font-semibold text-crimson underline underline-offset-4"
                >
                  View ticket
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
