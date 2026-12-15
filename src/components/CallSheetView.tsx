import { useState } from 'react';
import { Calendar, Clock, ExternalLink, MapPin } from 'lucide-react';
import type { CallSheet, TimeFormat, TimelineItemKind } from '../types';
import {
  buildTimeline,
  formatShootDate,
  formatTime,
} from '../utils/timeline';

type TimelineFilter = 'all' | 'scene' | 'cast';

interface CallSheetViewProps {
  sheet: CallSheet;
  timeFormat: TimeFormat;
  onToggleTimeFormat: () => void;
  isSharedPreview?: boolean;
  onEditSharedCopy?: () => void;
}

const BADGE_CLASS: Record<TimelineItemKind, string> = {
  general: 'badge-call',
  cast: 'badge-cast',
  scene: 'badge-scene',
};

export function CallSheetView({
  sheet,
  timeFormat,
  onToggleTimeFormat,
  isSharedPreview = false,
  onEditSharedCopy,
}: CallSheetViewProps) {
  const [filter, setFilter] = useState<TimelineFilter>('all');

  const fullTimeline = buildTimeline(sheet);
  const visibleItems =
    filter === 'all'
      ? fullTimeline
      : fullTimeline.filter((item) => item.kind === filter);

  const locationText = sheet.shoot.location.trim();
  const mapsUrl = locationText
    ? `https://maps.google.com/?q=${encodeURIComponent(locationText)}`
    : null;

  return (
    <article className="sheet-paper" aria-label="Call sheet">
      {isSharedPreview && (
        <div className="shared-banner no-print">
          <span>Viewing shared call sheet</span>
          {onEditSharedCopy && (
            <button
              type="button"
              className="btn btn-secondary btn-xs"
              onClick={onEditSharedCopy}
            >
              Edit a copy
            </button>
          )}
        </div>
      )}

      <header className="sheet-header">
        <div className="sheet-eyebrow-row">
          <span className="sheet-eyebrow">CALL SHEET</span>
          <button
            type="button"
            className="format-pill no-print"
            onClick={onToggleTimeFormat}
            title="Switch between 12-hour and 24-hour clock"
          >
            Clock: {timeFormat.toUpperCase()}
          </button>
        </div>

        <h2 className="sheet-title">
          {sheet.shoot.title.trim() || 'Untitled Shoot Day'}
        </h2>

        <div className="sheet-meta-grid">
          <div className="meta-card">
            <span className="meta-label">
              <Calendar size={14} aria-hidden="true" />
              Date
            </span>
            <strong className="meta-value">
              {formatShootDate(sheet.shoot.date)}
            </strong>
          </div>

          <div className="meta-card meta-card-call">
            <span className="meta-label">
              <Clock size={14} aria-hidden="true" />
              General Call
            </span>
            <strong className="meta-value mono">
              {formatTime(sheet.shoot.generalCallTime, timeFormat)}
            </strong>
          </div>

          <div className="meta-card meta-card-wide">
            <span className="meta-label">
              <MapPin size={14} aria-hidden="true" />
              Location
            </span>
            <div className="meta-location-row">
              <strong className="meta-value">
                {locationText || 'Location TBD'}
              </strong>
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="maps-link no-print"
                >
                  Map
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="sheet-controls no-print">
        <div className="filter-pills" role="group" aria-label="Schedule filter">
          <button
            type="button"
            className={`filter-pill ${filter === 'all' ? 'is-active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({fullTimeline.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === 'scene' ? 'is-active' : ''}`}
            onClick={() => setFilter('scene')}
          >
            Scenes ({sheet.scenes.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === 'cast' ? 'is-active' : ''}`}
            onClick={() => setFilter('cast')}
          >
            Cast ({sheet.cast.length})
          </button>
        </div>
      </div>

      <section aria-label="Chronological schedule">
        {visibleItems.length === 0 ? (
          <div className="sheet-empty">
            <p>No items in this view yet.</p>
            <span>Add scenes or cast members to build the schedule.</span>
          </div>
        ) : (
          <ol className="timeline-list">
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className={`timeline-row timeline-row-${item.kind}`}
              >
                <div className="timeline-time mono">
                  {formatTime(item.time, timeFormat)}
                </div>
                <div className="timeline-content">
                  <div className="timeline-top">
                    <span className={`type-badge ${BADGE_CLASS[item.kind]}`}>
                      {item.badge}
                    </span>
                    <strong className="timeline-title">{item.title}</strong>
                  </div>
                  <p className="timeline-sub">{item.subtitle}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <footer className="sheet-footer">
        <span>
          {sheet.scenes.length} {sheet.scenes.length === 1 ? 'scene' : 'scenes'} ·{' '}
          {sheet.cast.length} cast
        </span>
        <span>All times shown in chronological order</span>
      </footer>
    </article>
  );
}
