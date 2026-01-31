# Interaction Specification

## Visual States

### Pin States
| State | Visual | Description |
|-------|--------|-------------|
| `ghost` | Semi-transparent, pulsing | Candidate not yet committed |
| `preview` | Full opacity, dashed outline | User hovering/previewing |
| `committed` | Solid, full opacity | Confirmed and saved |
| `locked` | Solid + lock icon | User locked against AI changes |
| `optional` | Solid + toggle indicator | Can be toggled on/off |

### Route States
| State | Visual | Description |
|-------|--------|-------------|
| `preview` | Dashed line, lighter color | Showing potential route change |
| `committed` | Solid line | Current active route |

### Timeline Card States
| State | Visual | Description |
|-------|--------|-------------|
| `slot` | Skeleton/placeholder | Awaiting candidate selection |
| `candidate` | Ghost card, selectable | One of A/B/C options |
| `committed` | Solid card | Confirmed stop |
| `dragging` | Elevated, shadow | Being reordered |

## Operation -> UI Mutation Mapping

```typescript
// Operation types and their UI effects
const OP_UI_MAPPING = {
  SET_ORIGIN: {
    map: 'dropPin(origin, committed)',
    timeline: 'insertCard(0, start)',
    route: 'recalculate()',
  },
  SET_DESTINATION: {
    map: 'dropPin(destination, committed)',
    timeline: 'insertCard(-1, destination)',
    route: 'recalculate()',
  },
  ADD_SLOT: {
    timeline: 'insertCard(index, slot)',
    map: 'showSlotMarker()',
  },
  SUGGEST_CANDIDATES: {
    map: 'showGhostPins(candidates)',
    sheet: 'openPicker(candidates)',
  },
  PREVIEW_CANDIDATE: {
    map: 'highlightPin(candidate)',
    route: 'showDashedPreview()',
    timeline: 'highlightCard()',
  },
  COMMIT_CANDIDATE: {
    map: 'solidifyPin(candidate)',
    route: 'commitRoute()',
    timeline: 'commitCard()',
    snackbar: 'showUndo()',
  },
  REORDER_STOP: {
    timeline: 'moveCard(from, to)',
    route: 'morphRoute()',
  },
  REMOVE_STOP: {
    map: 'fadeOutPin()',
    timeline: 'removeCard()',
    route: 'recalculate()',
    snackbar: 'showUndo()',
  },
};
```

## Animation Timings

### Pin Animations
```typescript
const PIN_ANIMATIONS = {
  drop: {
    duration: 200, // ms
    easing: 'spring(1, 80, 10)',
    keyframes: ['scale(0)', 'scale(1.2)', 'scale(1)'],
  },
  ghostPulse: {
    duration: 1500,
    repeat: 'infinite',
    keyframes: ['opacity(0.5)', 'opacity(0.8)', 'opacity(0.5)'],
  },
  fadeOut: {
    duration: 150,
    easing: 'easeOut',
  },
  solidify: {
    duration: 200,
    easing: 'easeOut',
    keyframes: ['opacity(0.6)', 'opacity(1)', 'scale(1.1)', 'scale(1)'],
  },
};
```

### Route Animations
```typescript
const ROUTE_ANIMATIONS = {
  morph: {
    duration: 300, // ms
    easing: 'easeInOut',
    // Interpolate between old and new polyline points
  },
  dashPreview: {
    dashArray: [10, 5],
    opacity: 0.7,
  },
  commit: {
    duration: 200,
    keyframes: ['dashArray([10,5])', 'dashArray([0,0])'],
  },
};
```

### Card Animations
```typescript
const CARD_ANIMATIONS = {
  insert: {
    duration: 150,
    easing: 'easeOut',
    from: { opacity: 0, translateY: -20 },
    to: { opacity: 1, translateY: 0 },
  },
  remove: {
    duration: 150,
    easing: 'easeIn',
    to: { opacity: 0, height: 0 },
  },
  reorder: {
    duration: 200,
    easing: 'spring(1, 100, 15)',
  },
};
```

### Transaction Stagger
```typescript
const TRANSACTION_STAGGER = {
  // When applying multi-intent transaction
  sequence: ['constraints', 'slots', 'candidates'],
  delay: 100, // ms between each stage
};
```

## State Machines

### TripCanvasView States

```
                    +------------------+
                    |      EMPTY       |
                    | (no trip loaded) |
                    +--------+---------+
                             |
                    user types message
                             |
                             v
                    +------------------+
                    |     PARSING      |
                    | (extracting ops) |
                    +--------+---------+
                             |
              +--------------+--------------+
              |                             |
         needs info                   has origin+dest
              |                             |
              v                             v
    +------------------+         +------------------+
    |   CLARIFYING     |         |  ROUTE_LOADING   |
    | (showing chips)  |         | (fetching route) |
    +--------+---------+         +--------+---------+
              |                             |
         user taps chip              route received
              |                             |
              +-------------+---------------+
                            |
                            v
                   +------------------+
                   |     ACTIVE       |
                   | (route + timeline|
                   |    visible)      |
                   +--------+---------+
                            |
            +---------------+---------------+
            |               |               |
       user drags      AI suggests     user exports
            |               |               |
            v               v               v
   +-------------+  +---------------+  +-----------+
   |  REORDERING |  | PICKING       |  | EXPORTING |
   +-------------+  | (A/B/C sheet) |  +-----------+
                    +---------------+
```

### PlacePickerSheet States

```
    +------------------+
    |     CLOSED       |
    +--------+---------+
             |
    SUGGEST_CANDIDATES op
             |
             v
    +------------------+
    |     OPENING      |
    | (slide up anim)  |
    +--------+---------+
             |
             v
    +------------------+
    |    SELECTING     |<----+
    | (A/B/C visible)  |     |
    +--------+---------+     |
             |               |
      user taps option       |
             |               |
             v               |
    +------------------+     |
    |   PREVIEWING     |-----+
    | (dashed route)   |  tap different option
    +--------+---------+
             |
      +------+------+
      |             |
   Confirm       Cancel
      |             |
      v             v
  COMMIT_OP    +--------+
      |        | CLOSED |
      v        +--------+
  +--------+
  | CLOSED |
  +--------+
```

### PreviewRouteLayer States

```
    +------------------+
    |     HIDDEN       |
    +--------+---------+
             |
    PREVIEW_CANDIDATE op
             |
             v
    +------------------+
    |    RENDERING     |
    | (dashed route)   |
    +--------+---------+
             |
      +------+------+
      |             |
   COMMIT        CANCEL / new preview
      |             |
      v             v
  +--------+   +------------------+
  | HIDDEN |   |    RENDERING     |
  +--------+   | (new preview)    |
               +------------------+
```

## Gesture Handlers

### Timeline Card Drag
```typescript
const cardDragGesture = {
  onStart: 'elevate card, show drop zones',
  onMove: 'update position, highlight valid zones',
  onEnd: 'animate to new position or snap back',
  haptics: 'light on pickup, medium on drop',
};
```

### Map Pin Long Press
```typescript
const pinLongPressGesture = {
  threshold: 300, // ms
  onStart: 'show context menu (replace, remove, lock)',
  haptics: 'medium',
};
```

### Swipe to Dismiss
```typescript
const swipeToDismissGesture = {
  threshold: 100, // px
  direction: 'down',
  target: 'PlacePickerSheet',
  onComplete: 'cancel selection',
};
```

## Undo System

```typescript
interface UndoEntry {
  id: string;
  operation: Operation;
  inverseOperation: Operation;
  timestamp: number;
  expiresAt: number; // 30s after commit
}

// Undo snackbar behavior
const undoSnackbar = {
  duration: 5000, // ms visible
  position: 'bottom',
  action: 'UNDO',
  onTimeout: 'discard undo entry from stack',
};
```

## Performance Budgets

| Metric | Target | Max |
|--------|--------|-----|
| First route render | 1.5s | 2s |
| Pin drop animation | 16ms | 33ms |
| Route morph | 16ms | 33ms |
| Card insert | 8ms | 16ms |
| Touch response | 16ms | 50ms |
