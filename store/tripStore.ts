import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type {
  Place,
  Candidate,
  SlotType,
  ConstraintKey,
  Operation,
} from '@/lib/operations';

// Timeline item types
export type TimelineItemType = 'START' | 'STOP' | 'SLOT' | 'DESTINATION';

export interface TimelineStop {
  type: 'STOP';
  id: string;
  place: Place;
  duration: number; // minutes
  tags: string[];
  locked: boolean;
  optional: boolean;
  enabled: boolean; // if optional, whether currently enabled
}

export interface TimelineSlot {
  type: 'SLOT';
  id: string;
  slot_type: SlotType;
  around: string; // duration offset
  duration?: string;
  candidates: Candidate[];
  selectedCandidateId?: string;
  previewCandidateId?: string;
}

export interface TimelineStart {
  type: 'START';
  id: 'start';
  place: Place;
}

export interface TimelineDestination {
  type: 'DESTINATION';
  id: 'destination';
  place: Place;
}

export type TimelineItem =
  | TimelineStart
  | TimelineStop
  | TimelineSlot
  | TimelineDestination;

// Undo entry
export interface UndoEntry {
  id: string;
  operation: Operation;
  inverseData: unknown; // Data needed to reverse the operation
  timestamp: number;
  expiresAt: number;
}

// Trip state
export interface Trip {
  id: string;
  origin?: Place;
  destination?: Place;
  startTime?: string; // ISO datetime
  arriveBy?: string; // ISO datetime
  constraints: Partial<Record<ConstraintKey, boolean | number | string>>;
  timeline: TimelineItem[];
  routePolyline?: string; // Encoded polyline
  estimatedDuration?: number; // minutes
  estimatedDistance?: number; // km
}

// Canvas state
export type CanvasState =
  | 'empty'
  | 'parsing'
  | 'clarifying'
  | 'route_loading'
  | 'active'
  | 'reordering'
  | 'picking'
  | 'exporting';

// Picker state
export interface PickerState {
  isOpen: boolean;
  slotId?: string;
  candidates: Candidate[];
  previewingId?: string;
}

// Store interface
interface TripStore {
  // State
  trip: Trip | null;
  canvasState: CanvasState;
  picker: PickerState;
  undoStack: UndoEntry[];
  messages: { role: 'user' | 'assistant'; content: string }[];

  // Actions - Trip mutations
  createTrip: () => void;
  setOrigin: (place: Place) => void;
  setDestination: (place: Place) => void;
  setStartTime: (time: string) => void;
  setArriveBy: (time: string) => void;
  setConstraint: (
    key: ConstraintKey,
    value: boolean | number | string
  ) => void;

  // Actions - Timeline mutations
  addSlot: (
    slotId: string,
    slotType: SlotType,
    around: string,
    duration?: string
  ) => void;
  suggestCandidates: (slotId: string, candidates: Candidate[]) => void;
  previewCandidate: (slotId: string, candidateId: string) => void;
  commitCandidate: (slotId: string, candidateId: string) => void;
  clearPreview: () => void;
  reorderStop: (stopId: string, toIndex: number) => void;
  removeStop: (stopId: string) => void;
  lockStop: (stopId: string, locked: boolean) => void;
  toggleOptional: (stopId: string, enabled: boolean) => void;

  // Actions - Canvas state
  setCanvasState: (state: CanvasState) => void;

  // Actions - Picker
  openPicker: (slotId: string, candidates: Candidate[]) => void;
  closePicker: () => void;

  // Actions - Undo
  pushUndo: (entry: UndoEntry) => void;
  undo: () => void;
  clearExpiredUndo: () => void;

  // Actions - Messages
  addMessage: (role: 'user' | 'assistant', content: string) => void;

  // Actions - Apply operation
  applyOperation: (op: Operation) => void;
}

const UNDO_EXPIRY_MS = 30000; // 30 seconds

export const useTripStore = create<TripStore>()(
  immer((set, get) => ({
    // Initial state
    trip: null,
    canvasState: 'empty',
    picker: { isOpen: false, candidates: [] },
    undoStack: [],
    messages: [],

    // Trip mutations
    createTrip: () =>
      set((state) => {
        state.trip = {
          id: crypto.randomUUID(),
          constraints: {},
          timeline: [],
        };
        state.canvasState = 'empty';
      }),

    setOrigin: (place) =>
      set((state) => {
        if (!state.trip) return;
        state.trip.origin = place;
        // Add or update START in timeline
        const startIndex = state.trip.timeline.findIndex(
          (item) => item.type === 'START'
        );
        const startItem: TimelineStart = { type: 'START', id: 'start', place };
        if (startIndex >= 0) {
          state.trip.timeline[startIndex] = startItem;
        } else {
          state.trip.timeline.unshift(startItem);
        }
      }),

    setDestination: (place) =>
      set((state) => {
        if (!state.trip) return;
        state.trip.destination = place;
        // Add or update DESTINATION in timeline
        const destIndex = state.trip.timeline.findIndex(
          (item) => item.type === 'DESTINATION'
        );
        const destItem: TimelineDestination = {
          type: 'DESTINATION',
          id: 'destination',
          place,
        };
        if (destIndex >= 0) {
          state.trip.timeline[destIndex] = destItem;
        } else {
          state.trip.timeline.push(destItem);
        }
      }),

    setStartTime: (time) =>
      set((state) => {
        if (state.trip) state.trip.startTime = time;
      }),

    setArriveBy: (time) =>
      set((state) => {
        if (state.trip) state.trip.arriveBy = time;
      }),

    setConstraint: (key, value) =>
      set((state) => {
        if (state.trip) state.trip.constraints[key] = value;
      }),

    // Timeline mutations
    addSlot: (slotId, slotType, around, duration) =>
      set((state) => {
        if (!state.trip) return;
        const slot: TimelineSlot = {
          type: 'SLOT',
          id: slotId,
          slot_type: slotType,
          around,
          duration,
          candidates: [],
        };
        // Insert before destination
        const destIndex = state.trip.timeline.findIndex(
          (item) => item.type === 'DESTINATION'
        );
        if (destIndex >= 0) {
          state.trip.timeline.splice(destIndex, 0, slot);
        } else {
          state.trip.timeline.push(slot);
        }
      }),

    suggestCandidates: (slotId, candidates) =>
      set((state) => {
        if (!state.trip) return;
        const slot = state.trip.timeline.find(
          (item) => item.id === slotId && item.type === 'SLOT'
        ) as TimelineSlot | undefined;
        if (slot) {
          slot.candidates = candidates;
        }
        state.picker = { isOpen: true, slotId, candidates };
      }),

    previewCandidate: (slotId, candidateId) =>
      set((state) => {
        if (!state.trip) return;
        const slot = state.trip.timeline.find(
          (item) => item.id === slotId && item.type === 'SLOT'
        ) as TimelineSlot | undefined;
        if (slot) {
          slot.previewCandidateId = candidateId;
        }
        state.picker.previewingId = candidateId;
      }),

    commitCandidate: (slotId, candidateId) =>
      set((state) => {
        if (!state.trip) return;
        const slotIndex = state.trip.timeline.findIndex(
          (item) => item.id === slotId && item.type === 'SLOT'
        );
        if (slotIndex < 0) return;

        const slot = state.trip.timeline[slotIndex] as TimelineSlot;
        const candidate = slot.candidates.find((c) => c.id === candidateId);
        if (!candidate) return;

        // Convert slot to stop
        const stop: TimelineStop = {
          type: 'STOP',
          id: slotId,
          place: candidate.place,
          duration: 30, // default duration
          tags: candidate.badges || [],
          locked: false,
          optional: false,
          enabled: true,
        };
        state.trip.timeline[slotIndex] = stop;
        state.picker = { isOpen: false, candidates: [] };
      }),

    clearPreview: () =>
      set((state) => {
        if (!state.trip) return;
        state.trip.timeline.forEach((item) => {
          if (item.type === 'SLOT') {
            (item as TimelineSlot).previewCandidateId = undefined;
          }
        });
        state.picker.previewingId = undefined;
      }),

    reorderStop: (stopId, toIndex) =>
      set((state) => {
        if (!state.trip) return;
        const fromIndex = state.trip.timeline.findIndex(
          (item) => item.id === stopId
        );
        if (fromIndex < 0) return;
        const [item] = state.trip.timeline.splice(fromIndex, 1);
        state.trip.timeline.splice(toIndex, 0, item);
      }),

    removeStop: (stopId) =>
      set((state) => {
        if (!state.trip) return;
        state.trip.timeline = state.trip.timeline.filter(
          (item) => item.id !== stopId
        );
      }),

    lockStop: (stopId, locked) =>
      set((state) => {
        if (!state.trip) return;
        const stop = state.trip.timeline.find(
          (item) => item.id === stopId && item.type === 'STOP'
        ) as TimelineStop | undefined;
        if (stop) stop.locked = locked;
      }),

    toggleOptional: (stopId, enabled) =>
      set((state) => {
        if (!state.trip) return;
        const stop = state.trip.timeline.find(
          (item) => item.id === stopId && item.type === 'STOP'
        ) as TimelineStop | undefined;
        if (stop) stop.enabled = enabled;
      }),

    // Canvas state
    setCanvasState: (canvasState) => set({ canvasState }),

    // Picker
    openPicker: (slotId, candidates) =>
      set({ picker: { isOpen: true, slotId, candidates } }),

    closePicker: () =>
      set((state) => {
        state.picker = { isOpen: false, candidates: [] };
        get().clearPreview();
      }),

    // Undo
    pushUndo: (entry) =>
      set((state) => {
        state.undoStack.push(entry);
      }),

    undo: () => {
      const { undoStack } = get();
      if (undoStack.length === 0) return;
      // TODO: Implement undo logic based on operation type
      set((state) => {
        state.undoStack.pop();
      });
    },

    clearExpiredUndo: () =>
      set((state) => {
        const now = Date.now();
        state.undoStack = state.undoStack.filter(
          (entry) => entry.expiresAt > now
        );
      }),

    // Messages
    addMessage: (role, content) =>
      set((state) => {
        state.messages.push({ role, content });
      }),

    // Apply operation dispatcher
    applyOperation: (op) => {
      const store = get();
      switch (op.type) {
        case 'SET_ORIGIN':
          store.setOrigin(op.place);
          break;
        case 'SET_DESTINATION':
          store.setDestination(op.place);
          break;
        case 'SET_START_TIME':
          store.setStartTime(op.time);
          break;
        case 'SET_ARRIVE_BY':
          store.setArriveBy(op.time);
          break;
        case 'SET_CONSTRAINT':
          store.setConstraint(op.key, op.value);
          break;
        case 'ADD_SLOT':
          store.addSlot(op.slot_id, op.slot_type, op.around, op.duration);
          break;
        case 'SUGGEST_CANDIDATES':
          store.suggestCandidates(op.slot_id, op.candidates);
          break;
        case 'PREVIEW_CANDIDATE':
          store.previewCandidate(op.slot_id, op.candidate_id);
          break;
        case 'COMMIT_CANDIDATE':
          store.commitCandidate(op.slot_id, op.candidate_id);
          // Push to undo stack
          store.pushUndo({
            id: crypto.randomUUID(),
            operation: op,
            inverseData: null,
            timestamp: Date.now(),
            expiresAt: Date.now() + UNDO_EXPIRY_MS,
          });
          break;
        case 'REORDER_STOP':
          store.reorderStop(op.stop_id, op.to_index);
          break;
        case 'REMOVE_STOP':
          store.removeStop(op.stop_id);
          break;
        case 'LOCK_STOP':
          store.lockStop(op.stop_id, op.locked);
          break;
        case 'TOGGLE_OPTIONAL':
          store.toggleOptional(op.stop_id, op.enabled);
          break;
        default:
          console.warn('Unknown operation type:', op);
      }
    },
  }))
);
