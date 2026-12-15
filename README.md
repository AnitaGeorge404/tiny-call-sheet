# Tiny Call Sheet

A small, phone-friendly film call sheet web app. Enter your shoot day, scenes, and cast call times—and share a clean, chronological call sheet that anyone can open on their phone with no sign-in.

## Features

- **Shoot Day Header:** Date, location (with one-tap map link), and general crew call time.
- **Scenes & Cast Editors:** Add, inline-edit, and remove scenes (scene number, description, time) and cast members (actor name, character, call time).
- **Chronological Call Sheet:** Unified timeline combining General Call, Cast Calls, and Scenes in strict time order, with a `12h / 24h` clock toggle and `All / Scenes / Cast` filters.
- **Mobile-First + Print-Ready:** Split-pane editor + live sheet on desktop; dedicated **Call Sheet / Edit** tabs on phones; clean single-page `@media print` stylesheet for PDF export.
- **No-Backend Sharing & Persistence:** Auto-saves to `localStorage` and generates compact URL-encoded share links (`?s=...` via `lz-string`) so anyone on set can open the exact sheet on their phone without logging in.
- **Smart Paste Helper:** Paste plain-text shoot notes, scenes, or cast lists and extract structured items locally with a live preview before importing.

## Project Structure

```text
src/
  types.ts                    # CallSheet, Scene, CastMember, TimelineItem types
  sampleData.ts               # Sample shoot ("Night Diner — Day 2") & empty sheet helper
  utils/
    timeline.ts               # Chronological sorting, tie-breaking, 12h/24h formatting
    share.ts                  # URL-safe lz-string codec & localStorage persistence
    parser.ts                 # Local plain-text scene/cast schedule parser
  components/
    ShootDetailsForm.tsx      # Shoot title, date, location, general call inputs
    SceneListEditor.tsx       # Add / inline edit / delete scenes
    CastListEditor.tsx        # Add / inline edit / delete cast members
    CallSheetView.tsx         # Phone-first & print-ready chronological call sheet
    SmartPasteModal.tsx       # Paste plain-text notes -> preview -> apply
  test/                       # Vitest + React Testing Library unit & integration tests
```

## Local Development

```bash
npm install
npm run dev      # Start Vite dev server
npm test         # Run Vitest unit & component tests
npm run lint     # Run oxlint
npm run build    # Type-check and build production bundle to dist/
```
