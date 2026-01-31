# Microcopy Guidelines

## Core Principles

1. **Minimal** - AI text should be as short as possible
2. **Action-oriented** - Tell user what happened, not what will happen
3. **Commit-log style** - Past tense, factual, no filler words
4. **Chips over questions** - When clarification needed, show tappable options

## Confirmation Messages

### Route Set
```
Route set: {origin} -> {destination}.
```

### Route with Time
```
Route set: {origin} -> {destination}. Leaving {time}.
```

### Single Constraint
```
Set: {constraint}.
```

### Multiple Changes (Transaction)
```
Set: {constraint1}, {constraint2}. Added {slot_type} slot.
```

### Slot Added
```
Added {slot_type} stop around {time_offset}.
```

### Stop Committed
```
Added: {place_name}. +{detour_mins}min detour.
```

### Stop Removed
```
Removed {place_name}.
```

### Stop Reordered
```
Moved {place_name} to #{position}.
```

### Stop Locked
```
Locked {place_name}.
```

## Clarification Chips

### Missing Origin
```
chips: ["Use current location", "Pick on map"]
```

### Missing Destination
```
chips: ["Search destination", "Pick on map"]
```

### Missing Time
```
chips: ["Leave now", "Tonight", "Tomorrow", "Pick time"]
```

### Ambiguous Intent
```
chips: ["{interpretation_1}", "{interpretation_2}"]
```

## Error Messages

### Route Not Found
```
No route found between {origin} and {destination}. Try different locations?
```

### Location Permission Denied
```
Location access needed for current location. Using map instead.
```

### No Candidates Found
```
No {slot_type} options found in this area. Try a different stop type?
```

### Network Error
```
Connection issue. Tap to retry.
```

### Undo Expired
```
Can't undo. Change was made too long ago.
```

## Undo Snackbar

### Standard
```
{action_description}. [UNDO]
```

### Examples
```
Added Chai Point. [UNDO]
Removed Highway Dhaba. [UNDO]
Moved Scenic Point to #3. [UNDO]
```

## Place Picker Sheet

### Header
```
{slot_type} options
```

### Subheader (if time-based)
```
Around {time} from start
```

### Option Labels
```
A. {place_name}
   {rating} ({count}) | +{detour}min | {badge1}, {badge2}
```

### Preview State
```
Previewing route with {place_name}
```

### Confirm Button
```
Add {place_name}
```

## Constraint Badges

| Constraint | Badge Text |
|------------|------------|
| max_detour | "Max {n}min detour" |
| open_now | "Open now" |
| night_safe | "Night-safe" |
| has_parking | "Has parking" |
| family_friendly | "Family-friendly" |

## Stop Badges

| Quality | Badge Text |
|---------|------------|
| parking | "Parking" |
| open_late | "Open late" |
| clean_restroom | "Clean restrooms" |
| well_lit | "Well-lit" |
| highway_accessible | "Highway access" |
| fast_service | "Quick service" |

## Empty States

### No Trip
```
header: "Plan your trip"
prompt: "Tell me your trip. Example: 'Hyd to Mumbai, leave 10pm'"
```

### No Stops Yet
```
header: "Route ready"
prompt: "Add stops along the way. Try 'breakfast 2 hours in'"
```

### No Recent Trips
```
header: "No recent trips"
prompt: "Start planning your next adventure"
```

## Composer Placeholders

### Empty Trip
```
"Where are you going? e.g., 'Hyd to Mumbai'"
```

### Route Set, No Stops
```
"Add stops, constraints, or ask questions..."
```

### Active Trip
```
"Make changes or ask about the route..."
```

## Toast/Notification Patterns

### Success (Green)
```
{action} complete.
```

### Info (Blue)
```
{information}.
```

### Warning (Yellow)
```
{warning}. {suggested_action}?
```

### Error (Red)
```
{error}. {recovery_action}.
```

## Accessibility Labels

### Pin on Map
```
"{place_name}, {stop_type}. {status}."
```

### Timeline Card
```
"Stop {number}: {place_name}. {duration}. {badges}."
```

### Picker Option
```
"Option {letter}: {place_name}. {rating} stars. {detour} minute detour."
```
