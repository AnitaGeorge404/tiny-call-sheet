import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { STORAGE_KEY } from '../utils/share';

describe('Tiny Call Sheet App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  it('allows clearing, adding shoot details, scenes, and cast in time order', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /clear/i }));

    const titleInput = screen.getByLabelText(/shoot \/ episode title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Harbor Dawn');

    const locationInput = screen.getByLabelText(/^location$/i);
    await user.type(locationInput, 'Dock 9');

    // Add a later scene first (11:00), then an earlier cast member (07:30)
    await user.type(screen.getByLabelText(/scene #/i), '8B');
    const sceneTime = screen.getByLabelText(/scene time/i);
    await user.clear(sceneTime);
    await user.type(sceneTime, '11:00');
    await user.type(screen.getByLabelText(/short description/i), 'Boat departure');
    await user.click(screen.getByRole('button', { name: /add scene/i }));

    await user.type(screen.getByLabelText(/actor name/i), 'Nina Patel');
    const castTime = screen.getByLabelText(/^call time$/i);
    await user.clear(castTime);
    await user.type(castTime, '07:30');
    await user.type(screen.getByLabelText(/^character$/i), 'Captain');
    await user.click(screen.getByRole('button', { name: /add cast/i }));

    const scheduleSection = screen.getByRole('region', {
      name: /chronological schedule/i,
    });
    const timeline = within(scheduleSection).getByRole('list');
    const rows = within(scheduleSection).getAllByRole('listitem');

    expect(timeline).toBeInTheDocument();
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent(/General Crew Call/i); // 07:00
    expect(rows[1]).toHaveTextContent(/Nina Patel/i); // 07:30
    expect(rows[2]).toHaveTextContent(/Scene 8B/i); // 11:00

    // Saved in browser localStorage
    const saved = localStorage.getItem(STORAGE_KEY);
    expect(saved).toContain('Harbor Dawn');
    expect(saved).toContain('Nina Patel');
  });

  it('imports plain-text notes via Smart Paste modal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /clear/i }));
    await user.click(screen.getByRole('button', { name: /smart paste/i }));
    await user.click(screen.getByRole('button', { name: /insert example notes/i }));
    await user.click(screen.getByRole('button', { name: /add to call sheet/i }));

    const sheet = screen.getByRole('article', { name: /call sheet/i });
    expect(within(sheet).getByText(/Rooftop Chase — Day 3/i)).toBeInTheDocument();
    expect(within(sheet).getByText(/Maya Lin/i)).toBeInTheDocument();
    expect(within(sheet).getByText(/Scene 3A/i)).toBeInTheDocument();
  });
});
