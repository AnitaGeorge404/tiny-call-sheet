import type { ShootDay } from '../types';

interface ShootDetailsFormProps {
  shoot: ShootDay;
  onChange: (updated: ShootDay) => void;
}

export function ShootDetailsForm({ shoot, onChange }: ShootDetailsFormProps) {
  function updateField<K extends keyof ShootDay>(key: K, value: ShootDay[K]) {
    onChange({ ...shoot, [key]: value });
  }

  return (
    <section className="editor-card" aria-labelledby="shoot-day-heading">
      <div className="section-header">
        <h2 id="shoot-day-heading">Shoot Day</h2>
        <span className="section-hint">Basics shown at the top</span>
      </div>

      <div className="form-grid">
        <div className="field field-full">
          <label htmlFor="shoot-title">Shoot / Episode Title (optional)</label>
          <input
            id="shoot-title"
            type="text"
            value={shoot.title}
            placeholder="e.g. Night Diner — Day 2"
            onChange={(e) => updateField('title', e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="shoot-date">Shoot Date</label>
          <input
            id="shoot-date"
            type="date"
            value={shoot.date}
            onChange={(e) => updateField('date', e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="general-call">General Call Time</label>
          <input
            id="general-call"
            type="time"
            value={shoot.generalCallTime}
            onChange={(e) => updateField('generalCallTime', e.target.value)}
          />
        </div>

        <div className="field field-full">
          <label htmlFor="shoot-location">Location</label>
          <input
            id="shoot-location"
            type="text"
            value={shoot.location}
            placeholder="e.g. Pier 27 Warehouse, San Francisco"
            onChange={(e) => updateField('location', e.target.value)}
          />
        </div>
      </div>
    </section>
  );
}
