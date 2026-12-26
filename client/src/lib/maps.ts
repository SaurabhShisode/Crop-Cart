import { useSyncExternalStore } from 'react';

/** Google Maps is only fetched when something needs it: the map view, finding an area, or the road time at checkout. */
let loading: Promise<void> | null = null;
let refused = false;
const listeners = new Set<() => void>();

export const MAPS_FAILED = 'Google Maps is not working right now';

/** Google calls this when it does not accept the key: expired, over its limit, or not allowed on this site. */
Object.assign(window, {
  gm_authFailure: () => {
    refused = true;
    listeners.forEach((listener) => listener());
  },
});
/** Whether Google has refused the key, which it only says after the map is on the page. */
export const useMapsRefused = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => refused
  );

export function loadMaps() {
  loading ??= new Promise<void>((resolve, reject) => {
    const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!key) return reject(new Error(MAPS_FAILED));
    const fail = () => {
      loading = null;
      reject(new Error(MAPS_FAILED));
    };
    const timer = setTimeout(fail, 15_000);
    Object.assign(window, {
      cropcartMaps: () => {
        clearTimeout(timer);
        resolve();
      },
    });
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&callback=cropcartMaps`;
    script.async = true;
    script.onerror = () => {
      clearTimeout(timer);
      script.remove();
      fail();
    };
    document.head.append(script);
  });
  return loading;
}

/** Google leaves a request unanswered when it has refused the key, so nothing waits longer than this. */
function answered<T>(request: Promise<T>) {
  return new Promise<T>((resolve, reject) => {
    const fail = () => reject(new Error(MAPS_FAILED));
    if (refused) return fail();
    const timer = setTimeout(fail, 8_000);
    listeners.add(fail);
    request.then(resolve, reject).finally(() => {
      clearTimeout(timer);
      listeners.delete(fail);
    });
  });
}

/** Where a typed address or pincode is, or an error with a message to show. */
export async function findPlace(address: string) {
  await loadMaps();
  const { Geocoder } = (await google.maps.importLibrary('geocoding')) as google.maps.GeocodingLibrary;
  const { results } = await answered(new Geocoder().geocode({ address, region: 'in' })).catch((error: { code?: string }) => {
    if (error.code !== 'ZERO_RESULTS') throw new Error(MAPS_FAILED);
    return { results: [] as google.maps.GeocoderResult[] };
  });
  if (!results[0]) throw new Error('That place could not be found. Try a pincode.');
  const { lat, lng } = results[0].geometry.location;
  return { lat: lat(), lng: lng() };
}

/** Minutes by road, or null when Google has no answer. */
export async function minutesByRoad(from: { lat: number; lng: number }, to: { lat: number; lng: number }) {
  await loadMaps();
  const { DirectionsService } = (await google.maps.importLibrary('routes')) as google.maps.RoutesLibrary;
  const { routes } = await answered(
    new DirectionsService().route({ origin: from, destination: to, travelMode: 'DRIVING' as google.maps.TravelMode })
  ).catch(() => ({ routes: [] as google.maps.DirectionsRoute[] }));
  const seconds = routes[0]?.legs.reduce((sum, leg) => sum + (leg.duration?.value ?? 0), 0);
  return seconds ? Math.max(1, Math.round(seconds / 60)) : null;
}
