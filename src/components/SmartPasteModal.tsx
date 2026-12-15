import { useMemo, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { TimeFormat } from '../types';
import {
  parsePlainTextSchedule,
  SAMPLE_PASTE_TEXT,
  type ParsedSchedule,
} from '../utils/parser';
import { formatTime } from '../utils/timeline';

interface SmartPasteModalProps {
  isOpen: boolean;
  timeFormat: TimeFormat;
  onClose: () => void;
  onApply: (parsed: ParsedSchedule, replaceExisting: boolean) => void;
}

export function SmartPasteModal({
  isOpen,
  timeFormat,
  onClose,
  onApply,
}: SmartPasteModalProps) {
  const [text, setText] = useState('');
  const [replaceExisting, setReplaceExisting] = useState(false);

  const parsed = useMemo(() => parsePlainTextSchedule(text), [text]);

  if (!isOpen) return null;

  const hasShootUpdates = Object.keys(parsed.shootUpdates).length > 0;
  const totalFound =
    parsed.scenes.length + parsed.cast.length + (hasShootUpdates ? 1 : 0);

  function handleImport() {
    if (totalFound === 0) return;
    onApply(parsed, replaceExisting);
    setText('');
    onClose();
  }

  return (
    <div
      className="modal-backdrop no-print"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="smart-paste-title"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <Sparkles size={18} aria-hidden="true" />
            <h2 id="smart-paste-title">Smart Paste Scene &amp; Cast List</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close smart paste"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-desc">
          Paste rough shoot notes, scenes, or cast call times as plain text.
          Times, scene numbers, and character names are extracted automatically
          locally—no API key required.
        </p>

        <div className="modal-toolbar">
          <button
            type="button"
            className="btn btn-secondary btn-xs"
            onClick={() => setText(SAMPLE_PASTE_TEXT)}
          >
            Insert example notes
          </button>
          {text && (
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => setText('')}
            >
              Clear
            </button>
          )}
        </div>

        <label className="sr-only" htmlFor="smart-paste-textarea">
          Plain text schedule notes
        </label>
        <textarea
          id="smart-paste-textarea"
          className="paste-textarea"
          rows={7}
          value={text}
          placeholder={`Example:\nDate: 2026-12-20\nLocation: Pier 27, San Francisco\nGeneral Call: 6:30 AM\nCast: Maya Lin (Detective Park) - 7:00 AM\nScene 4A - EXT. PIER - Arrival in fog - 08:00`}
          onChange={(e) => setText(e.target.value)}
        />

        {text.trim() && (
          <div className="parse-preview" aria-live="polite">
            <div className="parse-preview-header">
              <strong>Detected items</strong>
              <span>
                {parsed.scenes.length} scenes · {parsed.cast.length} cast
              </span>
            </div>

            {hasShootUpdates && (
              <div className="parse-group">
                <span className="parse-group-label">Shoot info:</span>
                <span className="parse-chip">
                  {[
                    parsed.shootUpdates.title,
                    parsed.shootUpdates.date,
                    parsed.shootUpdates.location,
                    parsed.shootUpdates.generalCallTime
                      ? `Call ${formatTime(parsed.shootUpdates.generalCallTime, timeFormat)}`
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            )}

            {parsed.cast.length > 0 && (
              <ul className="parse-list">
                {parsed.cast.map((member) => (
                  <li key={member.id}>
                    <span className="type-badge badge-cast">CAST</span>
                    <span className="mono">
                      {formatTime(member.callTime, timeFormat)}
                    </span>
                    <span>
                      <strong>{member.name}</strong>
                      {member.character ? ` (${member.character})` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {parsed.scenes.length > 0 && (
              <ul className="parse-list">
                {parsed.scenes.map((scene) => (
                  <li key={scene.id}>
                    <span className="type-badge badge-scene">SCENE</span>
                    <span className="mono">
                      {formatTime(scene.time, timeFormat)}
                    </span>
                    <span>
                      <strong>Sc. {scene.sceneNumber}</strong> —{' '}
                      {scene.description}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {parsed.unrecognizedLines.length > 0 && (
              <p className="parse-warning">
                Skipped {parsed.unrecognizedLines.length} line(s) without a
                recognized time or label.
              </p>
            )}
          </div>
        )}

        <div className="modal-footer">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={replaceExisting}
              onChange={(e) => setReplaceExisting(e.target.checked)}
            />
            Replace existing scenes &amp; cast
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={totalFound === 0}
              onClick={handleImport}
            >
              Add to Call Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
