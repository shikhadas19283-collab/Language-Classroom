import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useApp } from '../lib/AppContext';

interface MapPickerProps {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
}

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function MapPicker({ lat, lng, onPick }: MapPickerProps) {
  const { t } = useApp();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [mapRef, setMapRef] = useState<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const pinIcon = L.divIcon({
    className: '',
    html: `<svg width="34" height="46" viewBox="0 0 34 46" xmlns="http://www.w3.org/2000/svg"><path d="M17 0C7.6 0 0 7.6 0 17c0 12.7 17 29 17 29s17-16.3 17-29C34 7.6 26.4 0 17 0z" fill="#294898"/><circle cx="17" cy="16.5" r="6.5" fill="#7D9CE0"/></svg>`,
    iconSize: [34, 46],
    iconAnchor: [17, 46],
  });

  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
    if (mapRef) {
      mapRef.setView([lat, lng], mapRef.getZoom());
    }
  }, [lat, lng, mapRef]);

  const search = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
      );
      if (res.ok) {
        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
      }
    } catch {
      setResults([]);
    }
    setSearching(false);
  };

  const pickResult = (r: NominatimResult) => {
    const newLat = parseFloat(r.lat);
    const newLng = parseFloat(r.lon);
    onPick(newLat, newLng);
    setResults([]);
    setQuery('');
  };

  const draggableMarker = (
    <Marker
      position={[lat, lng]}
      icon={pinIcon}
      draggable
      eventHandlers={{
        dragend: () => {
          const pos = markerRef.current?.getLatLng();
          if (pos) onPick(pos.lat, pos.lng);
        },
      }}
      ref={markerRef}
    />
  );

  return (
    <div>
      <div className="flex gap-2 mb-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              search();
            }
          }}
          placeholder={t('searchPlace')}
          className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none text-sm"
        />
        <button
          type="button"
          onClick={search}
          disabled={searching}
          className="px-5 py-2.5 rounded-lg bg-[#294898] text-white text-sm font-bold hover:bg-[#1d3570] disabled:opacity-60"
        >
          {searching ? '...' : t('search')}
        </button>
      </div>

      {results.length > 0 && (
        <ul className="mb-3 border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-40 overflow-y-auto bg-white">
          {results.map((r, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => pickResult(r)}
                className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50"
              >
                {r.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="rounded-xl overflow-hidden border border-slate-300" style={{ height: 360 }}>
        <MapContainer
          center={[lat, lng]}
          zoom={14}
          scrollWheelZoom
          className="h-full w-full"
          ref={setMapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onPick} />
          {draggableMarker}
        </MapContainer>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        {t('coords')}: <span className="font-mono font-semibold">{lat.toFixed(6)}, {lng.toFixed(6)}</span>
      </p>
    </div>
  );
}
