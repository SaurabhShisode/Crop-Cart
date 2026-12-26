import { useSyncExternalStore } from 'react';
import { load, save } from './storage';
import type { Crop } from './types';

/** Where the customer is. Kept only in this browser. */
export type Place = { label: string; lat?: number; lng?: number; pincode?: string };

const KEY = 'cropcartPlace';
export const NEARBY_KM = 25;

let current: Place | null = load<Place | null>(KEY, null);
const listeners = new Set<() => void>();

export function setPlace(place: Place | null) {
  current = place;
  save(KEY, place);
  listeners.forEach((listener) => listener());
}

export const usePlace = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current
  );

export function kmBetween(aLat: number, aLng: number, bLat: number, bLng: number) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((bLat - aLat) * rad) / 2) ** 2 +
    Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLng - aLng) * rad) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function kmTo(place: Place | null, crop: Crop) {
  if (place?.lat === undefined || place.lng === undefined || !crop.location) return null;
  return kmBetween(place.lat, place.lng, crop.location.latitude, crop.location.longitude);
}

export const sayKm = (km: number) => (km < 1 ? 'under 1 km' : km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString('en-IN')} km`);

export const deliversTo = (crop: Crop, pincode: string) => crop.regionPincodes.some((pin) => pin.trim() === pincode);

export const askBrowserForPlace = () =>
  new Promise<{ lat: number; lng: number }>((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('This browser cannot share a location'));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      (error) => reject(new Error(error.code === error.PERMISSION_DENIED ? 'Location is blocked for this site. Allow it in your browser, or type your pincode.' : 'Your location could not be found. Try typing your pincode.')),
      { timeout: 10_000, maximumAge: 300_000 }
    );
  });
