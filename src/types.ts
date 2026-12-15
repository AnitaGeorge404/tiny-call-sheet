export interface Scene {
  id: string;
  sceneNumber: string;
  description: string;
  time: string; // 24-hour "HH:MM"
}

export interface CastMember {
  id: string;
  name: string;
  character: string;
  callTime: string; // 24-hour "HH:MM"
}

export interface ShootDay {
  title: string;
  date: string; // "YYYY-MM-DD"
  location: string;
  generalCallTime: string; // 24-hour "HH:MM"
}

export interface CallSheet {
  shoot: ShootDay;
  scenes: Scene[];
  cast: CastMember[];
}

export type TimelineItemKind = 'general' | 'cast' | 'scene';

export interface TimelineItem {
  id: string;
  kind: TimelineItemKind;
  time: string; // "HH:MM" or ""
  sortMinutes: number;
  title: string;
  subtitle: string;
  badge: string;
}

export type TimeFormat = '12h' | '24h';
