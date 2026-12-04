import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

const LokeixonMarker: React.FC<{
  lat: number;
  lng: number;
  name: string;
  address: string;
  addressNote: string;
  phone: string;
}> = ({ lat, lng, name, address, addressNote, phone }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat, lng }}
        onClick={() => setOpen((prev) => !prev)}
        title={name}
      >
        <Pin background="#7F1D1D" borderColor="#C99A49" glyphColor="#F7F3EB" scale={1.2} />
      </AdvancedMarker>

      {open && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => setOpen(false)}>
          <div className="text-[#0D0A08] p-1">
            <p className="font-bold text-sm">{name}</p>
            <p className="text-xs text-stone-700 mt-0.5">{address}</p>
            {addressNote && <p className="text-xs text-stone-500 mt-0.5">{addressNote}</p>}
            <p className="text-xs font-medium text-stone-800 mt-1.5">{phone}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const LocationMap: React.FC<{ heightClass?: string }> = ({
  heightClass = 'h-[360px] md:h-[420px]',
}) => {
  const { settings } = useRestaurant();
  const center = { lat: settings.mapLat || -25.9669, lng: settings.mapLng || 32.5784 };
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${settings.address}, ${settings.city || 'Maputo'}`
  )}`;

  if (!MAPS_API_KEY) {
    return (
      <div
        className={`${heightClass} w-full rounded-xl border border-[#2C241E] bg-[#17110E] flex flex-col items-center justify-center p-6 text-center`}
      >
        <MapPin className="w-8 h-8 text-[#C99A49] mb-3" />
        <p className="font-display text-2xl text-[#F7F3EB]">{settings.name}</p>
        <p className="text-sm text-[#C8BEB0] mt-1">
          {settings.address} · {settings.addressNote}
        </p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#C99A49] text-[#0D0A08] text-xs font-semibold rounded-lg hover:bg-[#D4A95E] transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          Abrir no Google Maps
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className={`${heightClass} w-full overflow-hidden rounded-xl border border-[#2C241E]`}>
        <APIProvider apiKey={MAPS_API_KEY} language="pt" region="MZ">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={center}
            defaultZoom={16}
            gestureHandling="greedy"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <LokeixonMarker
              lat={center.lat}
              lng={center.lng}
              name={settings.name}
              address={settings.address}
              addressNote={settings.addressNote}
              phone={settings.phone}
            />
          </GoogleMap>
        </APIProvider>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#C8BEB0]">
        <span>
          {settings.address} · {settings.addressNote}
        </span>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#C99A49] hover:text-[#D4A95E] font-medium transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Obter Direções
        </a>
      </div>
    </div>
  );
};
