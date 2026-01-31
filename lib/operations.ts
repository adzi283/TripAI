import { z } from 'zod';

// Place schema
export const PlaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  lat: z.number(),
  lng: z.number(),
  address: z.string().optional(),
  types: z.array(z.string()).optional(),
});
export type Place = z.infer<typeof PlaceSchema>;

// Candidate schema
export const CandidateSchema = z.object({
  id: z.string(),
  place: PlaceSchema,
  thumbnail_url: z.string().url().optional(),
  rating: z.number().min(0).max(5).optional(),
  rating_count: z.number().int().min(0).optional(),
  open_now: z.boolean().optional(),
  badges: z.array(z.string()).optional(),
  impact: z.object({
    delta_minutes: z.number(),
    delta_km: z.number(),
  }),
});
export type Candidate = z.infer<typeof CandidateSchema>;

// Slot types
export const SlotTypeSchema = z.enum([
  'breakfast',
  'lunch',
  'dinner',
  'coffee',
  'fuel',
  'rest',
  'scenic',
  'attraction',
  'break',
  'custom',
]);
export type SlotType = z.infer<typeof SlotTypeSchema>;

// Constraint keys
export const ConstraintKeySchema = z.enum([
  'max_detour',
  'open_now',
  'night_safe',
  'has_parking',
  'family_friendly',
  'budget',
]);
export type ConstraintKey = z.infer<typeof ConstraintKeySchema>;

// Operation schemas
export const SetOriginOp = z.object({
  type: z.literal('SET_ORIGIN'),
  place: PlaceSchema,
});

export const SetDestinationOp = z.object({
  type: z.literal('SET_DESTINATION'),
  place: PlaceSchema,
});

export const SetStartTimeOp = z.object({
  type: z.literal('SET_START_TIME'),
  time: z.string().datetime(),
});

export const SetArriveByOp = z.object({
  type: z.literal('SET_ARRIVE_BY'),
  time: z.string().datetime(),
});

export const SetConstraintOp = z.object({
  type: z.literal('SET_CONSTRAINT'),
  key: ConstraintKeySchema,
  value: z.union([z.boolean(), z.number(), z.string()]),
});

export const AddSlotOp = z.object({
  type: z.literal('ADD_SLOT'),
  slot_id: z.string(),
  slot_type: SlotTypeSchema,
  around: z.string(), // Duration like "+2h", "30m"
  duration: z.string().optional(),
  optional: z.boolean().default(false),
});

export const SuggestCandidatesOp = z.object({
  type: z.literal('SUGGEST_CANDIDATES'),
  slot_id: z.string(),
  candidates: z.array(CandidateSchema).min(1).max(3),
});

export const PreviewCandidateOp = z.object({
  type: z.literal('PREVIEW_CANDIDATE'),
  slot_id: z.string(),
  candidate_id: z.string(),
});

export const CommitCandidateOp = z.object({
  type: z.literal('COMMIT_CANDIDATE'),
  slot_id: z.string(),
  candidate_id: z.string(),
});

export const ReorderStopOp = z.object({
  type: z.literal('REORDER_STOP'),
  stop_id: z.string(),
  to_index: z.number().int().min(0),
});

export const RemoveStopOp = z.object({
  type: z.literal('REMOVE_STOP'),
  stop_id: z.string(),
});

export const LockStopOp = z.object({
  type: z.literal('LOCK_STOP'),
  stop_id: z.string(),
  locked: z.boolean(),
});

export const ToggleOptionalOp = z.object({
  type: z.literal('TOGGLE_OPTIONAL'),
  stop_id: z.string(),
  enabled: z.boolean(),
});

export const ReplaceStopOp = z.object({
  type: z.literal('REPLACE_STOP'),
  stop_id: z.string(),
  new_place: PlaceSchema,
});

// Union of all operations
export const OperationSchema = z.discriminatedUnion('type', [
  SetOriginOp,
  SetDestinationOp,
  SetStartTimeOp,
  SetArriveByOp,
  SetConstraintOp,
  AddSlotOp,
  SuggestCandidatesOp,
  PreviewCandidateOp,
  CommitCandidateOp,
  ReorderStopOp,
  RemoveStopOp,
  LockStopOp,
  ToggleOptionalOp,
  ReplaceStopOp,
]);
export type Operation = z.infer<typeof OperationSchema>;

// Transaction schema
export const TransactionSchema = z.object({
  id: z.string(),
  timestamp: z.string().datetime(),
  operations: z.array(OperationSchema),
  confirmation: z.string().max(100).optional(),
});
export type Transaction = z.infer<typeof TransactionSchema>;

// Helper to get inverse operation for undo
export function getInverseOperation(
  op: Operation,
  _previousState: unknown
): Operation | null {
  switch (op.type) {
    case 'REMOVE_STOP':
      // Would need previous stop data to restore
      return null;
    case 'REORDER_STOP':
      // Would need previous index
      return null;
    default:
      return null;
  }
}
