import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';
import type { CallSheet, CastMember, Scene } from '../types';

export const STORAGE_KEY = 'tiny-call-sheet:v1';
export const SHARE_PARAM = 's';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function sanitizeScene(item: unknown, index: number): Scene | null {
  if (!isRecord(item)) return null;
  return {
    id: asString(item.id, `scene-${index}`),
    sceneNumber: asString(item.sceneNumber),
    description: asString(item.description),
    time: asString(item.time),
  };
}

function sanitizeCast(item: unknown, index: number): CastMember | null {
  if (!isRecord(item)) return null;
  return {
    id: asString(item.id, `cast-${index}`),
    name: asString(item.name),
    character: asString(item.character),
    callTime: asString(item.callTime),
  };
}

export function normalizeCallSheet(raw: unknown): CallSheet | null {
  if (!isRecord(raw) || !isRecord(raw.shoot)) return null;

  const scenesRaw = Array.isArray(raw.scenes) ? raw.scenes : [];
  const castRaw = Array.isArray(raw.cast) ? raw.cast : [];

  return {
    shoot: {
      title: asString(raw.shoot.title),
      date: asString(raw.shoot.date),
      location: asString(raw.shoot.location),
      generalCallTime: asString(raw.shoot.generalCallTime),
    },
    scenes: scenesRaw
      .map(sanitizeScene)
      .filter((s): s is Scene => s !== null),
    cast: castRaw
      .map(sanitizeCast)
      .filter((c): c is CastMember => c !== null),
  };
}

/**
 * Encodes a CallSheet into a compact URL-safe payload so anyone can open it
 * on their phone without sign-in or a backend database.
 */
export function encodeCallSheetToToken(sheet: CallSheet): string {
  const json = JSON.stringify(sheet);
  return compressToEncodedURIComponent(json);
}

export function decodeCallSheetFromToken(token: string): CallSheet | null {
  if (!token.trim()) return null;
  try {
    const json = decompressFromEncodedURIComponent(token.trim());
    if (!json) return null;
    const parsed: unknown = JSON.parse(json);
    return normalizeCallSheet(parsed);
  } catch {
    return null;
  }
}

export function buildShareUrl(sheet: CallSheet, baseHref?: string): string {
  const url = new URL(baseHref ?? window.location.href);
  url.searchParams.set(SHARE_PARAM, encodeCallSheetToToken(sheet));
  return url.toString();
}

export function readSharedCallSheetFromUrl(search: string): CallSheet | null {
  const params = new URLSearchParams(search);
  const token = params.get(SHARE_PARAM);
  if (!token) return null;
  return decodeCallSheetFromToken(token);
}

export function loadSavedCallSheet(): CallSheet | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeCallSheet(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveCallSheet(sheet: CallSheet): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sheet));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}
