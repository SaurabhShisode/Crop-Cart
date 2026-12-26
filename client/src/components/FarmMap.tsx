import { GoogleMap, InfoWindowF, MarkerF } from '@react-google-maps/api';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadMaps, MAPS_FAILED, useMapsRefused } from '../lib/maps';
import { rupees } from '../lib/money';
import { usePlace } from '../lib/place';
import type { Crop } from '../lib/types';

const INDIA = { lat: 22.97, lng: 78.66 };

/** One pin per place, with everything sold from there. */
export default function FarmMap({ crops }: { crops: Crop[] }) {
  const place = usePlace();
  const refused = useMapsRefused();
  const [loaded, setState] = useState<'loading' | 'ready' | string>('loading');
  const state = refused ? MAPS_FAILED : loaded;
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    let here = true;
    loadMaps().then(() => here && setState('ready'), (error: Error) => here && setState(error.message));
    return () => {
      here = false;
    };
  }, []);

  const spots = useMemo(() => {
    const map = new Map<string, { key: string; lat: number; lng: number; crops: Crop[] }>();
    for (const crop of crops) {
      if (!crop.location) continue;
      const { latitude: lat, longitude: lng } = crop.location;
      const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
      const spot = map.get(key) ?? { key, lat, lng, crops: [] };
      spot.crops.push(crop);
      map.set(key, spot);
    }
    return [...map.values()];
  }, [crops]);

  if (state !== 'ready') {
    return <div className="panel flex h-[28rem] items-center justify-center p-6 text-center text-muted" role="status">{state === 'loading' ? 'Loading the map…' : `${state}. Everything is still in the list.`}</div>;
  }
  const home = place?.lat !== undefined && place.lng !== undefined ? { lat: place.lat, lng: place.lng } : null;
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '28rem' }}
        center={home ?? INDIA}
        zoom={home ? 10 : 5}
        options={{ streetViewControl: false, mapTypeControl: false }}
        onLoad={(map) => {
          if (home || spots.length === 0) return;
          const bounds = new google.maps.LatLngBounds();
          spots.forEach((spot) => bounds.extend(spot));
          map.fitBounds(bounds, 60);
        }}
      >
        {home && <MarkerF position={home} title="You" label="You" />}
        {spots.map((spot) => (
          <MarkerF key={spot.key} position={spot} title={`${spot.crops[0].farmerName ?? 'Farm'}, ${spot.crops.length} crops`} onClick={() => setOpen(spot.key)}>
            {open === spot.key && (
              <InfoWindowF position={spot} onCloseClick={() => setOpen(null)}>
                <div className="max-h-56 min-w-48 overflow-y-auto font-sans text-[15px] text-[#121a14]">
                  <p className="font-semibold">{[...new Set(spot.crops.map((crop) => crop.farmerName ?? 'A farmer'))].join(', ')}</p>
                  <ul className="mt-1">
                    {spot.crops.map((crop) => (
                      <li key={crop._id} className="flex justify-between gap-4 py-0.5"><Link to={`/crop/${crop._id}`} className="underline underline-offset-2">{crop.name}</Link><span className="num">{rupees(crop.price)}</span></li>
                    ))}
                  </ul>
                </div>
              </InfoWindowF>
            )}
          </MarkerF>
        ))}
      </GoogleMap>
    </div>
  );
}
