# PRD v3 - TripCanvas (iOS-first, chat-controlled setup, no roles)

## Product Stance

TripCanvas is a planning + decision layer that renders on a map and exports to navigation apps. It is not a navigation replacement.

The core experience is:
**Type freely -> AI applies changes -> map/timeline updates instantly -> minimal confirmations -> optional pickers.**

## Vision

A user can type:

> "Planning a roadtrip from Hyderabad to Mumbai. Start 10pm. Reach by 12pm. Add scenic stops and breakfast ~2 hours in. Keep detours under 20 mins and prioritize safe night stops."

...and the app:
- Recognizes trip intent
- Sets origin/destination/time constraints
- Draws the route
- Creates timeline slots
- Offers A/B/C candidates only when required
- Keeps AI text minimal

**Chat is the control surface. Canvas is the product.**

## Goals & Success Criteria

### Product Goals
- Chat -> visible canvas mutation in <2 seconds for most edits
- Minimize reading: users mostly tap (confirm/preview/add/undo)
- High trust: no hallucinated stops; show impact of changes
- Smoothness moat: route morphing, ghost states, previews, Undo

### Success Metrics (MVP)
- Time-to-first-route-render (TFRR) < 2s after user's first "Hyd to Mumbai" type request
- Time-to-first-stop-commit (TTFSC) < 60s median
- Undo rate after commits < 10%
- Export rate > 35% of created trips

## Target Users (no roles for now)

- **Solo Planner**: roadtrips/weekend trips, wants scenic + food + timing constraints
- **Explorer**: wants "near me" micro-itinerary (v1 optional)

## Non-goals (explicit)

- Turn-by-turn navigation
- Multi-user collaboration in MVP
- Full booking/OTA flows

## Core UX Principles (non-negotiable)

### A) "Chat compiles into operations"
AI outputs structured ops that mutate a canonical Trip state. UI reflects the change immediately. AI text is minimal.

### B) "Canvas-first feedback"
The map and timeline show changes instantly; chat is just the command line.

### C) "Preview before commit"
Any non-trivial change defaults to preview state (ghost pins + dashed route + Confirm/Cancel).

### D) "Undo always"
Every commit has Undo; ops are event-sourced for reliability.

## Primary Flows

### Flow A - Chat-controlled trip creation

**User input examples:**
- "Plan a trip from Hyderabad to Mumbai"
- "Hyd to Mumbai tomorrow, leave 10pm, reach by noon"
- "Start from my current location to Pune"

**System behavior:**
1. Parse: origin, destination, time constraints (if present)
2. If missing key info, ask with chips (not questions):
   - "Use current location?" / "Pick start"
   - "When are you leaving?" chips: Tonight / Tomorrow / Pick time
3. As soon as origin + destination are known:
   - Render route
   - Render timeline skeleton (Start -> Destination)
   - Show constraint chips row (defaults)

**AI confirmation style (minimal):**
> "Route set: Hyderabad -> Mumbai. Want start time or 'leave now'?"

**Acceptance:** From the first message, route appears in <2s once origin+destination are resolved.

### Flow B - Multi-intent message -> single transaction apply

User types a paragraph ("bunch of things"). System:
1. Extracts multiple intents
2. Applies in one transaction: constraints update, slots appear, candidates prepared
3. Shows 1-line confirmation

**Example micro-confirmation:**
> "Set: start 10pm, arrive by 12pm, detour <=20m, night-safe. Added breakfast slot +2h."

### Flow C - Slot-based planning

AI creates Slots when user expresses timed/segmented stop intent:
- "breakfast 2 hours in" -> Breakfast Slot @ +2h
- "break every 2 hours" -> Break Slots @ +2h, +4h, ...
- "scenic viewpoint somewhere" -> Scenic Slot (optional)

Slots show as placeholder cards in the timeline.

### Flow D - Map-native 3-choice picker

Triggered when user asks for a category rather than specific place:
- "Good restaurant 2 hours in"

System:
1. Slot appears ("Restaurant Slot @ +2h")
2. Three ghost pins A/B/C appear
3. Place Picker Sheet opens with name, badges, thumbnail, detour delta, rating
4. Tapping A/B/C previews dashed route + ETA delta
5. Confirm commits it; ghost->solid; dashed->solid
6. Tiny confirmation + Undo snackbar

### Flow E - Reorder / Replace / Lock / Optionalize

- Drag timeline card reorder -> route morphs
- Replace stop -> picker with previews
- Lock stop (prevents AI moving/removing)
- Optional stop toggles on/off
- Undo for every commit

### Flow F - Export

- Export ordered stops to Apple Maps / Google Maps
- Share a read-only itinerary link (optional later)

## Screen Specs

### Screen 1 - Home
- "Start planning" (drops into Canvas with empty state)
- Recent trips

### Screen 2 - Trip Canvas (primary screen)

**Empty state:**
- Map centered on current location (if permitted)
- Chat composer prompt: "Tell me your trip. Example: 'Hyd to Mumbai, leave 10pm'"
- Suggested quick chips: "Plan a roadtrip" / "Explore near me"

**Post-route state:**
- Map route visible
- Timeline visible
- Constraint chips row visible
- Chat as collapsible bottom sheet

### Screen 3 - Stop Detail
- Badges + "why"
- Replace/remove/lock/optional
- Alternates list

### Screen 4 - Place Picker Sheet
- A/B/C options with previews and confirm/cancel

## Motion & Smoothness Spec

### Visual States
- Ghost pin = candidate
- Solid pin = committed
- Dashed route = preview
- Solid route = committed
- Slot placeholder = skeleton stop card

### Animation Targets
- Pin drop: 150-250ms
- Route morph: 200-350ms
- Card insertion: 150ms
- Transaction apply: stagger (chips -> slots -> candidates)

### Performance
- 60fps on canvas interactions
- No full map re-mounts during edits

## Data Model

### Trip
- id
- origin_place, destination_place
- start_time, arrive_by (optional)
- constraints (detour, open-now, night-safe, etc.)
- timeline: ordered list of TimelineItem
- event_log: list of ops for undo/redo

### TimelineItem
- type: START | STOP | SLOT | DESTINATION
- STOP: place_id, duration, tags, locked, optional, quality
- SLOT: slot_type, target_offset/segment, candidates, status

### Candidate
- place_id
- name
- lat/lng
- thumbnail_url (if available)
- rating + count
- open_hours (if available)
- impact: delta_minutes, delta_km

## Stop Quality (MVP-friendly)

**v1 Badges derived from:**
- Place type/category
- Rating count thresholds
- Open hours availability
- Basic review keyword signals

**UI:**
- Compact badges: "parking", "open late", "clean restroom", "well-lit"
- "Why?" sheet (short, explainable)

## MVP Scope

### Include
- Chat-controlled trip creation (origin/destination/time)
- Canvas: map + timeline + composer
- Slot system + A/B/C pickers with previews
- Add/remove/reorder/replace
- Constraints chips + semantic chips while typing
- Undo/redo
- Export

### Exclude (explicitly later)
- Multi-user roles and proposals inbox
- Drive mode voice UX
- Templates marketplace
