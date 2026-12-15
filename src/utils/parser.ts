import type { CastMember, Scene, ShootDay } from '../types';
import { createId } from './timeline';

export interface ParsedSchedule {
  shootUpdates: Partial<ShootDay>;
  scenes: Scene[];
  cast: CastMember[];
  unrecognizedLines: string[];
}

export const SAMPLE_PASTE_TEXT = `Title: Rooftop Chase — Day 3
Date: 2026-12-20
Location: Pier 27 Warehouse, San Francisco
General Call: 6:30 AM

Cast: Maya Lin (Detective Park) - 7:00 AM
Cast: Sam Rivera as Barista @ 7:45am
Cast: Jordan Lee - Security Guard - 09:00

Scene 1 - EXT. PIER ENTRANCE - Arriving in fog - 08:00
Sc. 3A: INT. WAREHOUSE - Finding the ledger, 9:30 AM
11:15 | Scene 6 | Rooftop confrontation
Scene 9 (2:00 PM) Helicopter extraction`;

const TIME_PATTERN = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/gi;

/**
 * Extracts and normalizes a time mention from text into 24-hour "HH:MM".
 */
export function extractTimeFromText(line: string): {
  time: string;
  stripped: string;
} {
  const matches = [...line.matchAll(TIME_PATTERN)];
  // Walk matches from right to left and pick the first valid time token
  for (let i = matches.length - 1; i >= 0; i--) {
    const m = matches[i];
    const rawHour = Number(m[1]);
    const rawMin = m[2] ? Number(m[2]) : 0;
    const meridiem = m[3]?.toLowerCase();

    // Bare integers without ":" or am/pm (e.g. "Scene 12") are NOT times
    if (!m[2] && !meridiem) continue;
    if (rawMin < 0 || rawMin > 59) continue;

    let hour = rawHour;
    if (meridiem) {
      if (rawHour < 1 || rawHour > 12) continue;
      if (meridiem === 'pm' && hour !== 12) hour += 12;
      if (meridiem === 'am' && hour === 12) hour = 0;
    } else if (rawHour < 0 || rawHour > 23) {
      continue;
    }

    const formatted = `${String(hour).padStart(2, '0')}:${String(rawMin).padStart(2, '0')}`;
    const start = m.index ?? 0;
    const end = start + m[0].length;
    const stripped = (line.slice(0, start) + ' ' + line.slice(end)).trim();

    return { time: formatted, stripped };
  }

  return { time: '', stripped: line.trim() };
}

function normalizeDateInput(raw: string): string {
  const iso = /\b(\d{4}-\d{2}-\d{2})\b/.exec(raw);
  if (iso) return iso[1];

  const parsed = new Date(raw.trim());
  if (!Number.isNaN(parsed.getTime())) {
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  return '';
}

function cleanSeparators(text: string): string {
  return text
    .replace(/^[\s\-–—|:•*,]+/, '')
    .replace(/[\s\-–—|:•*,]+$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function parseCastBody(body: string, callTime: string): CastMember | null {
  const withoutPrefix = body.replace(/^(?:cast|actor|talent)\s*:\s*/i, '').trim();
  if (!withoutPrefix) return null;

  // Format 1: "Name (Character)"
  const parenMatch = /^(.+?)\s*\(([^)]+)\)\s*(.*)$/.exec(withoutPrefix);
  if (parenMatch) {
    const name = cleanSeparators(parenMatch[1]);
    const character = cleanSeparators(parenMatch[2]);
    if (name) {
      return {
        id: createId('cast'),
        name,
        character,
        callTime,
      };
    }
  }

  // Format 2: "Name as Character"
  const asMatch = /^(.+?)\s+as\s+(.+)$/i.exec(withoutPrefix);
  if (asMatch) {
    return {
      id: createId('cast'),
      name: cleanSeparators(asMatch[1]),
      character: cleanSeparators(asMatch[2]),
      callTime,
    };
  }

  // Format 3: "Name - Character" or "Name | Character"
  const parts = withoutPrefix
    .split(/\s*(?:\||–|—|-(?=\s)|,)\s*/)
    .map(cleanSeparators)
    .filter(Boolean);

  if (parts.length >= 2) {
    return {
      id: createId('cast'),
      name: parts[0],
      character: parts.slice(1).join(' · '),
      callTime,
    };
  }

  return {
    id: createId('cast'),
    name: cleanSeparators(withoutPrefix),
    character: '',
    callTime,
  };
}

function parseSceneBody(body: string, time: string): Scene | null {
  const cleaned = cleanSeparators(body.replace(/\|/g, ' - '));
  const sceneMatch = /^(?:scene|sc\.?)\s*([a-z0-9]+)\b[:\s\-–—|]*(.*)$/i.exec(
    cleaned,
  );

  if (sceneMatch) {
    return {
      id: createId('scene'),
      sceneNumber: sceneMatch[1].toUpperCase(),
      description: cleanSeparators(sceneMatch[2]) || 'Scene details TBD',
      time,
    };
  }

  // Look for "Scene X" later in the line (e.g. "11:15 | Scene 6 | Rooftop")
  const embeddedMatch = /\b(?:scene|sc\.?)\s*([a-z0-9]+)\b/i.exec(cleaned);
  if (embeddedMatch) {
    const sceneNumber = embeddedMatch[1].toUpperCase();
    const rest = cleanSeparators(
      cleaned.replace(embeddedMatch[0], ''),
    );
    return {
      id: createId('scene'),
      sceneNumber,
      description: rest || 'Scene details TBD',
      time,
    };
  }

  return null;
}

/**
 * Parses a plain-text call sheet / scene list into structured shoot details,
 * cast members, and scenes without requiring any external API keys.
 */
export function parsePlainTextSchedule(rawText: string): ParsedSchedule {
  const shootUpdates: Partial<ShootDay> = {};
  const scenes: Scene[] = [];
  const cast: CastMember[] = [];
  const unrecognizedLines: string[] = [];

  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•]\s+/, '').trim())
    .filter(Boolean);

  for (const line of lines) {
    const titleMatch = /^(?:title|project|production|shoot)\s*:\s*(.+)$/i.exec(line);
    if (titleMatch) {
      shootUpdates.title = titleMatch[1].trim();
      continue;
    }

    const dateMatch = /^(?:shoot\s*)?date\s*:\s*(.+)$/i.exec(line);
    if (dateMatch) {
      const normalized = normalizeDateInput(dateMatch[1]);
      if (normalized) {
        shootUpdates.date = normalized;
        continue;
      }
    }

    const locationMatch = /^(?:location|address|set)\s*:\s*(.+)$/i.exec(line);
    if (locationMatch) {
      shootUpdates.location = locationMatch[1].trim();
      continue;
    }

    const callMatch = /^(?:general\s*call|crew\s*call|call\s*time|call)\s*:\s*(.+)$/i.exec(
      line,
    );
    if (callMatch) {
      const { time } = extractTimeFromText(callMatch[1]);
      if (time) {
        shootUpdates.generalCallTime = time;
        continue;
      }
    }

    const { time, stripped } = extractTimeFromText(line);
    const cleanedLine = cleanSeparators(
      stripped
        .replace(/\(\s*\)/g, '')
        .replace(/@\s*$/g, ''),
    );

    const isExplicitCast = /^(?:cast|actor|talent)\s*:/i.test(line);
    const isExplicitScene = /\b(?:scene|sc\.?)\s*[a-z0-9]+\b/i.test(line);

    if (isExplicitCast) {
      const member = parseCastBody(cleanedLine, time);
      if (member) {
        cast.push(member);
        continue;
      }
    }

    if (isExplicitScene) {
      const scene = parseSceneBody(cleanedLine, time);
      if (scene) {
        scenes.push(scene);
        continue;
      }
    }

    // Heuristic fallback: "Name (Character)" or "Name as Character" with a time
    if (
      time &&
      (/\([^)]+\)/.test(cleanedLine) || /\s+as\s+/i.test(cleanedLine))
    ) {
      const member = parseCastBody(cleanedLine, time);
      if (member) {
        cast.push(member);
        continue;
      }
    }

    // Heuristic fallback: Any line with a time and text becomes a scene
    if (time && cleanedLine) {
      scenes.push({
        id: createId('scene'),
        sceneNumber: String(scenes.length + 1),
        description: cleanedLine,
        time,
      });
      continue;
    }

    unrecognizedLines.push(line);
  }

  return { shootUpdates, scenes, cast, unrecognizedLines };
}
