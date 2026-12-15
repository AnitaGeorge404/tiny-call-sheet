import type { CallSheet, TimeFormat, TimelineItem, TimelineItemKind } from '../types';

const KIND_PRIORITY: Record<TimelineItemKind, number> = {
  general: 0,
  cast: 1,
  scene: 2,
};

/**
 * Converts "HH:MM" (24h) into minutes since midnight for deterministic sorting.
 * Missing or malformed times are pushed to the end (9999).
 */
export function parseTimeToMinutes(time: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return 9999;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return 9999;
  return hours * 60 + minutes;
}

/**
 * Formats "HH:MM" in either 12-hour ("6:30 AM") or 24-hour ("06:30") notation.
 */
export function formatTime(time: string, format: TimeFormat = '12h'): string {
  const mins = parseTimeToMinutes(time);
  if (mins === 9999) return 'TBD';

  const hours24 = Math.floor(mins / 60);
  const minutes = mins % 60;
  const paddedMin = String(minutes).padStart(2, '0');

  if (format === '24h') {
    return `${String(hours24).padStart(2, '0')}:${paddedMin}`;
  }

  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${paddedMin} ${period}`;
}

/**
 * Formats "YYYY-MM-DD" as a readable shoot date (e.g., "Fri, Dec 18, 2026").
 */
export function formatShootDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr || 'Date TBD';

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month, day));

  if (Number.isNaN(utcDate.getTime())) return dateStr;

  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate);
}

/**
 * Builds a unified chronological schedule combining General Call, Cast Calls, and Scenes.
 */
export function buildTimeline(sheet: CallSheet): TimelineItem[] {
  const items: TimelineItem[] = [];

  if (sheet.shoot.generalCallTime.trim()) {
    items.push({
      id: 'general-call',
      kind: 'general',
      time: sheet.shoot.generalCallTime,
      sortMinutes: parseTimeToMinutes(sheet.shoot.generalCallTime),
      title: 'General Crew Call',
      subtitle: sheet.shoot.location.trim() || 'Location TBD',
      badge: 'CALL',
    });
  }

  for (const member of sheet.cast) {
    items.push({
      id: `cast-${member.id}`,
      kind: 'cast',
      time: member.callTime,
      sortMinutes: parseTimeToMinutes(member.callTime),
      title: member.name.trim() || 'Unnamed Cast',
      subtitle: member.character.trim()
        ? `as ${member.character.trim()}`
        : 'Cast call',
      badge: 'CAST',
    });
  }

  for (const scene of sheet.scenes) {
    const label = scene.sceneNumber.trim()
      ? `Scene ${scene.sceneNumber.trim()}`
      : 'Scene';
    items.push({
      id: `scene-${scene.id}`,
      kind: 'scene',
      time: scene.time,
      sortMinutes: parseTimeToMinutes(scene.time),
      title: label,
      subtitle: scene.description.trim() || 'No description',
      badge: 'SCENE',
    });
  }

  return items.sort((a, b) => {
    if (a.sortMinutes !== b.sortMinutes) {
      return a.sortMinutes - b.sortMinutes;
    }
    if (a.kind !== b.kind) {
      return KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind];
    }
    return a.title.localeCompare(b.title, undefined, { numeric: true });
  });
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}
