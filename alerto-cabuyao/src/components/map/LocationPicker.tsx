'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useMemo } from 'react';
import { Circle, LayersControl, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { CABUYAO_BOUNDS, CABUYAO_CENTER } from '@/lib/utils/geo';

type Position = { lat: number; lng: number };

type Props = {
  position: Position | null;
  accuracy: number | null;
  onChange: (lat: number, lng: number) => void;
};

const pinIcon = L.divIcon({
  className: '',
  html: '<div style="width:22px;height:22px;border-radius:9999px;background:#D31135;border:3px solid #ffffff;box-shadow:0 0 0 2px #D31135,0 2px 6px rgba(15,23,42,.35)"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function ClickToPlace({ onChange }: { onChange: Props['onChange'] }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function KeepPinInView({ position }: { position: Position | null }) {
  const map = useMap();
  useEffect(() => {
    if (!position) return;
    const target = L.latLng(position.lat, position.lng);
    if (!map.getBounds().contains(target) || map.getZoom() < 16) {
      map.setView(target, Math.max(map.getZoom(), 17), { animate: true });
    }
  }, [map, position]);
  return null;
}

export default function LocationPicker({ position, accuracy, onChange }: Props) {
  const markerHandlers = useMemo(
    () => ({
      dragend(e: L.LeafletEvent) {
        const ll = (e.target as L.Marker).getLatLng();
        onChange(ll.lat, ll.lng);
      },
    }),
    [onChange]
  );

  return (
    <MapContainer
      center={[CABUYAO_CENTER.lat, CABUYAO_CENTER.lng]}
      zoom={14}
      minZoom={12}
      maxBounds={CABUYAO_BOUNDS}
      maxBoundsViscosity={1}
      className="h-80 w-full sm:h-96"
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
      <ClickToPlace onChange={onChange} />
      <KeepPinInView position={position} />
      {position && (
        <>
          {accuracy != null && accuracy > 0 && (
            <Circle
              center={[position.lat, position.lng]}
              radius={accuracy}
              pathOptions={{ color: '#D31135', weight: 1, fillColor: '#D31135', fillOpacity: 0.1 }}
            />
          )}
          <Marker
            position={[position.lat, position.lng]}
            icon={pinIcon}
            draggable
            eventHandlers={markerHandlers}
          />
        </>
      )}
    </MapContainer>
  );
}
