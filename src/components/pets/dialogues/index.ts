import type { BeginningsChapterId } from '../../../data/beginningsBook';
import {
  DIALOGUE_ENTRIES,
  DIALOGUE_THREADS,
  type DialogueEntry,
} from '../petDialogueRegistry';
import { PET_PROFILES } from '../petAssets';
import type { PetId, PetSiteSection, RelationshipSequence } from '../petTypes';
import {
  ALL_CANONICAL_SCENARIOS,
  ALL_EXTENDED_TRIGGERS,
  ANIMATION_INTENT_TO_CLIP,
  SUGGESTION_ACTION_REGISTRY,
  hydrateCompactDialogueRow,
  moodToBubbleTone,
  normalizeMoodForPet,
  type CanonicalDialogueScenario,
  type CompactDialogueRow,
  type ExtendedConversationChain,
  type ExtendedDialogueEntry,
  type ExtendedDialogueScenario,
  type ExtendedDialogueTrigger,
} from './dialogueTypes';
import {
  LEGACY_THREAD_MAPPING_BY_ENTRY_ID,
  LEGACY_THREAD_MAPPING_BY_THREAD_ID,
  LEGACY_THREAD_SCENARIO_MAPPINGS,
  getLegacyMappingReport,
  type LegacyThreadScenarioMapping,
} from './legacyScenarioMapping';
import { HOME_DIALOGUE_ROWS } from './homeDialogue';
import { CHAPTER_DIALOGUE_ROWS } from './chapterDialogue';
import { SPECIAL_MEMORIES_DIALOGUE_ROWS } from './specialMemoriesDialogue';
import { BIRTHDAY_DIALOGUE_ROWS } from './birthdayDialogue';
import { LETTER_CORRIDOR_DIALOGUE_ROWS } from './letterCorridorDialogue';
import { FIRST_DATE_DIALOGUE_ROWS } from './firstDateDialogue';
import { GALLERY_DIALOGUE_ROWS } from './galleryDialogue';
import { MEDIA_DIALOGUE_ROWS } from './mediaDialogue';
import { POINTER_DIALOGUE_ROWS } from './pointerDialogue';
import { PETTING_DIALOGUE_ROWS } from './pettingDialogue';
import { CAT_RELATIONSHIP_DIALOGUE_ROWS } from './catRelationshipDialogue';
import { IDLE_MOOD_DIALOGUE_ROWS } from './idleMoodDialogue';

export * from './dialogueTypes';
export {
  LEGACY_THREAD_MAPPING_BY_ENTRY_ID,
  LEGACY_THREAD_MAPPING_BY_THREAD_ID,
  LEGACY_THREAD_SCENARIO_MAPPINGS,
  getLegacyMappingReport,
  type LegacyThreadScenarioMapping,
};

export type RotationPoolTrack = 'zara' | 'ash' | 'conversation';
export type RotationPoolKey = `${CanonicalDialogueScenario}:${RotationPoolTrack}`;

export function makePoolKey(
  scenario: CanonicalDialogueScenario,
  track: RotationPoolTrack
): RotationPoolKey {
  return `${scenario}:${track}`;
}

export function normalizeDialogueText(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\u00A0]+/g, ' ')
    .trim();
}

export interface UnifiedRotationUnit {
  unitId: string;
  kind: 'solo' | 'conversation';
  source: 'original' | 'expanded';
  scenario: CanonicalDialogueScenario;
  track: RotationPoolTrack;
  poolKey: RotationPoolKey;
  speaker: PetId | 'both';
  trigger: ExtendedDialogueTrigger;
  triggers: ExtendedDialogueTrigger[];
  routeScope?: PetSiteSection[];
  chapterScope?: BeginningsChapterId;
  antiRepeatGroup: string;
  linkedSequence?: RelationshipSequence;
  requiresBothPresent: boolean;
  turns: ExtendedDialogueEntry[];
  turnIds: string[];
}

const ALL_COMPACT_ROWS: readonly CompactDialogueRow[] = [
  ...HOME_DIALOGUE_ROWS,
  ...CHAPTER_DIALOGUE_ROWS,
  ...SPECIAL_MEMORIES_DIALOGUE_ROWS,
  ...BIRTHDAY_DIALOGUE_ROWS,
  ...LETTER_CORRIDOR_DIALOGUE_ROWS,
  ...FIRST_DATE_DIALOGUE_ROWS,
  ...GALLERY_DIALOGUE_ROWS,
  ...MEDIA_DIALOGUE_ROWS,
  ...POINTER_DIALOGUE_ROWS,
  ...PETTING_DIALOGUE_ROWS,
  ...CAT_RELATIONSHIP_DIALOGUE_ROWS,
  ...IDLE_MOOD_DIALOGUE_ROWS,
];

const CHAPTER_ID_SET = new Set<string>([
  'the-day-of-raised-hands',
  'the-first-hello',
  'the-game-that-changed-things',
  'the-bunny-gift',
  'the-ikea-visit',
  'the-night-we-took-the-long-way',
  'our-first-date',
  'our-outings',
]);

const CANONICAL_SCENARIO_SET = new Set<string>(ALL_CANONICAL_SCENARIOS);
const EXTENDED_TRIGGER_SET = new Set<string>(ALL_EXTENDED_TRIGGERS);

function adaptOriginalEntry(entry: DialogueEntry): ExtendedDialogueEntry {
  const mappedInfo = LEGACY_THREAD_MAPPING_BY_ENTRY_ID.get(entry.id);
  const mapping = mappedInfo?.mapping;
  const isMultiTurn = mapping?.speakerOrConversation === 'two_cat_conversation';
  const turnIndex = mappedInfo?.turnIndex ?? 0;
  const totalTurns = mappedInfo?.totalTurns ?? 1;
  const followUpId =
    isMultiTurn && mapping && turnIndex + 1 < totalTurns
      ? mapping.dialogueIds[turnIndex + 1]
      : undefined;

  const mood = normalizeMoodForPet(entry.speaker, entry.tone);
  const wordCount = entry.text.trim().split(/\s+/).filter(Boolean).length;
  const minDisplayMs = Math.max(4_500, Math.min(9_500, 3_600 + wordCount * 290));
  const clip = entry.animationClip;

  return {
    id: entry.id,
    speaker: entry.speaker,
    recipient: entry.recipient === 'dad' ? 'both' : entry.recipient,
    dialogueType: isMultiTurn ? 'conversation_turn' : 'solo',
    scenario: mapping?.assignedScenario ?? 'moods_idle_return_visits',
    trigger: mapping?.resolvedTrigger ?? 'ambient.opportunity',
    routeScope: mapping?.routeScope ? [...mapping.routeScope] : undefined,
    chapterScope: CHAPTER_ID_SET.has(entry.scope)
      ? (entry.scope as BeginningsChapterId)
      : mapping?.chapterScope,
    text: entry.text,
    mood,
    tone: moodToBubbleTone(mood),
    bubbleStyle: entry.bubbleStyle,
    animationIntent: `legacy_${clip}`,
    animationClip: clip,
    priority: 45,
    minDisplayMs,
    dismissalPolicy: 'auto',
    autoDismissAfterMs: minDisplayMs + 1_200,
    cooldownMs: 36_000,
    antiRepeatGroup: mapping?.threadId ?? entry.topic,
    conversationId: isMultiTurn ? mapping?.threadId : undefined,
    turnIndex: isMultiTurn ? turnIndex : undefined,
    followUpId,
    source: 'original',
  };
}

const HYDRATED_EXPANDED: ExtendedDialogueEntry[] = ALL_COMPACT_ROWS.map(hydrateCompactDialogueRow);

// Link followUpId across multi-turn conversations in the expanded 1,000-entry catalogue
const convTurnBuckets = new Map<string, ExtendedDialogueEntry[]>();
for (const entry of HYDRATED_EXPANDED) {
  if (!entry.conversationId) continue;
  const bucket = convTurnBuckets.get(entry.conversationId) ?? [];
  bucket.push(entry);
  convTurnBuckets.set(entry.conversationId, bucket);
}

export const EXPANDED_CONVERSATION_CHAINS: ExtendedConversationChain[] = [];
export const EXPANDED_CONVERSATION_BY_ID = new Map<string, ExtendedConversationChain>();

for (const [conversationId, turns] of convTurnBuckets.entries()) {
  turns.sort((a, b) => (a.turnIndex ?? 1) - (b.turnIndex ?? 1));
  for (let i = 0; i < turns.length - 1; i++) {
    turns[i].followUpId = turns[i + 1].id;
  }
  const first = turns[0];
  const chain: ExtendedConversationChain = {
    conversationId,
    scenario: first.scenario,
    trigger: first.trigger,
    turns,
    linkedSequence: turns.find((t) => t.linkedSequence)?.linkedSequence,
    requiresBothPresent: new Set(turns.map((t) => t.speaker)).size > 1,
  };
  EXPANDED_CONVERSATION_CHAINS.push(chain);
  EXPANDED_CONVERSATION_BY_ID.set(conversationId, chain);
}

export const ORIGINAL_150_ADAPTED: readonly ExtendedDialogueEntry[] =
  DIALOGUE_ENTRIES.map(adaptOriginalEntry);

export const EXPANDED_1000_DIALOGUES: readonly ExtendedDialogueEntry[] = HYDRATED_EXPANDED;

export const ALL_EXTENDED_DIALOGUES: readonly ExtendedDialogueEntry[] = [
  ...ORIGINAL_150_ADAPTED,
  ...EXPANDED_1000_DIALOGUES,
];

export const EXTENDED_DIALOGUE_BY_ID = new Map<string, ExtendedDialogueEntry>(
  ALL_EXTENDED_DIALOGUES.map((e) => [e.id, e])
);

export const EXPANDED_SOLO_BY_TRIGGER = new Map<ExtendedDialogueTrigger, ExtendedDialogueEntry[]>();
export const EXPANDED_CONVERSATIONS_BY_TRIGGER = new Map<
  ExtendedDialogueTrigger,
  ExtendedConversationChain[]
>();
export const EXPANDED_BY_SCENARIO = new Map<ExtendedDialogueScenario, ExtendedDialogueEntry[]>();

for (const entry of EXPANDED_1000_DIALOGUES) {
  const sList = EXPANDED_BY_SCENARIO.get(entry.scenario) ?? [];
  sList.push(entry);
  EXPANDED_BY_SCENARIO.set(entry.scenario, sList);

  if (entry.dialogueType === 'solo') {
    const tList = EXPANDED_SOLO_BY_TRIGGER.get(entry.trigger) ?? [];
    tList.push(entry);
    EXPANDED_SOLO_BY_TRIGGER.set(entry.trigger, tList);
  }
}

for (const chain of EXPANDED_CONVERSATION_CHAINS) {
  const list = EXPANDED_CONVERSATIONS_BY_TRIGGER.get(chain.trigger) ?? [];
  list.push(chain);
  EXPANDED_CONVERSATIONS_BY_TRIGGER.set(chain.trigger, list);
}

// ---------------------------------------------------------------------------
// UNIFIED SCENARIO ROTATION UNITS (150 LEGACY + 1,000 EXPANDED = 1,150 RECORDS)
// ---------------------------------------------------------------------------

function buildUnifiedRotationUnits(): UnifiedRotationUnit[] {
  const units: UnifiedRotationUnit[] = [];

  // 1. Original multi-turn conversations (by thread) & original solo lines
  const originalByThreadId = new Map<string, ExtendedDialogueEntry[]>();
  const originalSoloEntries: ExtendedDialogueEntry[] = [];

  for (const entry of ORIGINAL_150_ADAPTED) {
    if (entry.dialogueType === 'conversation_turn' && entry.conversationId) {
      const list = originalByThreadId.get(entry.conversationId) ?? [];
      list.push(entry);
      originalByThreadId.set(entry.conversationId, list);
    } else {
      originalSoloEntries.push(entry);
    }
  }

  for (const entry of originalSoloEntries) {
    const scenario = entry.scenario as CanonicalDialogueScenario;
    const track: RotationPoolTrack = entry.speaker;
    units.push({
      unitId: entry.id,
      kind: 'solo',
      source: 'original',
      scenario,
      track,
      poolKey: makePoolKey(scenario, track),
      speaker: entry.speaker,
      trigger: entry.trigger,
      triggers: [entry.trigger],
      routeScope: entry.routeScope,
      chapterScope: entry.chapterScope,
      antiRepeatGroup: entry.antiRepeatGroup,
      linkedSequence: entry.linkedSequence,
      requiresBothPresent: false,
      turns: [entry],
      turnIds: [entry.id],
    });
  }

  for (const [threadId, turns] of originalByThreadId.entries()) {
    turns.sort((a, b) => (a.turnIndex ?? 0) - (b.turnIndex ?? 0));
    const first = turns[0];
    const scenario = first.scenario as CanonicalDialogueScenario;
    const triggers = Array.from(new Set(turns.map((t) => t.trigger)));
    units.push({
      unitId: threadId,
      kind: 'conversation',
      source: 'original',
      scenario,
      track: 'conversation',
      poolKey: makePoolKey(scenario, 'conversation'),
      speaker: 'both',
      trigger: first.trigger,
      triggers,
      routeScope: first.routeScope,
      chapterScope: turns.find((t) => t.chapterScope)?.chapterScope,
      antiRepeatGroup: threadId,
      linkedSequence: turns.find((t) => t.linkedSequence)?.linkedSequence,
      requiresBothPresent: new Set(turns.map((t) => t.speaker)).size > 1,
      turns,
      turnIds: turns.map((t) => t.id),
    });
  }

  // 2. Expanded solo entries
  for (const entry of EXPANDED_1000_DIALOGUES) {
    if (entry.dialogueType !== 'solo') continue;
    const scenario = entry.scenario as CanonicalDialogueScenario;
    const track: RotationPoolTrack = entry.speaker;
    units.push({
      unitId: entry.id,
      kind: 'solo',
      source: 'expanded',
      scenario,
      track,
      poolKey: makePoolKey(scenario, track),
      speaker: entry.speaker,
      trigger: entry.trigger,
      triggers: [entry.trigger],
      routeScope: entry.routeScope,
      chapterScope: entry.chapterScope,
      antiRepeatGroup: entry.antiRepeatGroup,
      linkedSequence: entry.linkedSequence,
      requiresBothPresent: false,
      turns: [entry],
      turnIds: [entry.id],
    });
  }

  // 3. Expanded multi-turn conversation chains
  for (const chain of EXPANDED_CONVERSATION_CHAINS) {
    const first = chain.turns[0];
    const scenario = chain.scenario as CanonicalDialogueScenario;
    const triggers = Array.from(new Set(chain.turns.map((t) => t.trigger)));
    units.push({
      unitId: chain.conversationId,
      kind: 'conversation',
      source: 'expanded',
      scenario,
      track: 'conversation',
      poolKey: makePoolKey(scenario, 'conversation'),
      speaker: 'both',
      trigger: chain.trigger,
      triggers,
      routeScope: first.routeScope,
      chapterScope: chain.turns.find((t) => t.chapterScope)?.chapterScope,
      antiRepeatGroup: chain.conversationId,
      linkedSequence: chain.linkedSequence,
      requiresBothPresent: chain.requiresBothPresent,
      turns: chain.turns,
      turnIds: chain.turns.map((t) => t.id),
    });
  }

  return units;
}

export const UNIFIED_ROTATION_UNITS: readonly UnifiedRotationUnit[] = buildUnifiedRotationUnits();

export const UNIFIED_UNITS_BY_ID = new Map<string, UnifiedRotationUnit>(
  UNIFIED_ROTATION_UNITS.map((u) => [u.unitId, u])
);

export const UNIFIED_UNITS_BY_POOL = new Map<RotationPoolKey, UnifiedRotationUnit[]>();
for (const scenario of ALL_CANONICAL_SCENARIOS) {
  for (const track of ['zara', 'ash', 'conversation'] as const) {
    UNIFIED_UNITS_BY_POOL.set(makePoolKey(scenario, track), []);
  }
}
for (const unit of UNIFIED_ROTATION_UNITS) {
  const bucket = UNIFIED_UNITS_BY_POOL.get(unit.poolKey) ?? [];
  bucket.push(unit);
  UNIFIED_UNITS_BY_POOL.set(unit.poolKey, bucket);
}

export function computeRegistryFingerprint(
  units: readonly UnifiedRotationUnit[] = UNIFIED_ROTATION_UNITS
): string {
  // Deterministic 64-bit FNV-1a-style pair encoded cleanly in hex
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (const u of units) {
    const token = `${u.unitId}|${u.poolKey}|${u.turnIds.join(',')};`;
    for (let i = 0; i < token.length; i++) {
      const code = token.charCodeAt(i);
      h1 ^= code;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (code + i) & 0xff;
      h2 = Math.imul(h2, 0x01000193) >>> 0;
    }
  }
  return `v2_${units.length}_${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export interface ScenarioAccountingSummary {
  scenario: CanonicalDialogueScenario;
  totalDialogueRecords: number;
  atomicRotationUnits: number;
  zaraSoloRecords: number;
  ashSoloRecords: number;
  completeLinkedConversations: number;
  conversationTurns: number;
}

export interface DialogueRegistryAuditReport {
  valid: boolean;
  originalLegacyRecords: number;
  originalLegacyThreads: number;
  expandedRecords: number;
  totalUniqueIds: number;
  duplicateIds: string[];
  duplicateNormalizedTexts: Array<{ normalizedText: string; ids: string[] }>;
  crossLibraryDuplicateTexts: Array<{
    normalizedText: string;
    originalIds: string[];
    expandedIds: string[];
  }>;
  missingScenarioAssignments: string[];
  invalidTriggers: string[];
  invalidConversationRelationships: string[];
  unresolvedAnimationIntents: string[];
  invalidClips: string[];
  invalidSuggestions: string[];
  accounting: {
    totalDialogueRecords: number;
    atomicRotationUnits: number;
    zaraSoloRecords: number;
    ashSoloRecords: number;
    completeLinkedConversations: number;
    individualConversationTurns: number;
  };
  perScenario: ScenarioAccountingSummary[];
}

export function auditDialogueRegistry(): DialogueRegistryAuditReport {
  const idSet = new Set<string>();
  const duplicateIds: string[] = [];
  const textBuckets = new Map<string, { originalIds: string[]; expandedIds: string[] }>();

  const missingScenarioAssignments: string[] = [];
  const invalidTriggers: string[] = [];
  const invalidConversationRelationships: string[] = [];
  const unresolvedAnimationIntents: string[] = [];
  const invalidClips: string[] = [];
  const invalidSuggestions: string[] = [];

  for (const entry of ALL_EXTENDED_DIALOGUES) {
    if (idSet.has(entry.id)) {
      duplicateIds.push(entry.id);
    }
    idSet.add(entry.id);

    const norm = normalizeDialogueText(entry.text);
    const bucket = textBuckets.get(norm) ?? { originalIds: [], expandedIds: [] };
    if (entry.source === 'original') {
      bucket.originalIds.push(entry.id);
    } else {
      bucket.expandedIds.push(entry.id);
    }
    textBuckets.set(norm, bucket);

    if (!CANONICAL_SCENARIO_SET.has(entry.scenario)) {
      missingScenarioAssignments.push(`${entry.id}:${entry.scenario}`);
    }

    if (!EXTENDED_TRIGGER_SET.has(entry.trigger)) {
      invalidTriggers.push(`${entry.id}:${entry.trigger}`);
    }

    if (
      !entry.animationIntent.startsWith('legacy_') &&
      !ANIMATION_INTENT_TO_CLIP[entry.animationIntent]
    ) {
      unresolvedAnimationIntents.push(`${entry.id}:${entry.animationIntent}`);
    }

    if (!PET_PROFILES[entry.speaker]?.clips[entry.animationClip]) {
      invalidClips.push(`${entry.id}:${entry.animationClip}`);
    }

    if (entry.suggestion && !SUGGESTION_ACTION_REGISTRY[entry.suggestion.actionId]) {
      invalidSuggestions.push(`${entry.id}:${entry.suggestion.actionId}`);
    }

    if (entry.dialogueType === 'conversation_turn' && !entry.conversationId) {
      invalidConversationRelationships.push(`${entry.id}:missing_conversationId`);
    }
    if (entry.followUpId && !EXTENDED_DIALOGUE_BY_ID.has(entry.followUpId)) {
      invalidConversationRelationships.push(`${entry.id}:dangling_followUpId:${entry.followUpId}`);
    }
  }

  // Validate atomic unit / conversation relationships
  for (const unit of UNIFIED_ROTATION_UNITS) {
    if (unit.kind === 'conversation') {
      if (unit.turns.length < 2) {
        invalidConversationRelationships.push(`${unit.unitId}:fewer_than_2_turns`);
      }
      const turnScenarios = new Set(unit.turns.map((t) => t.scenario));
      if (turnScenarios.size > 1) {
        invalidConversationRelationships.push(`${unit.unitId}:mixed_scenarios`);
      }
      const turnChapters = new Set(unit.turns.map((t) => t.chapterScope).filter(Boolean));
      if (turnChapters.size > 1) {
        invalidConversationRelationships.push(`${unit.unitId}:mixed_chapters`);
      }
      for (let i = 0; i < unit.turns.length - 1; i++) {
        if (unit.turns[i].followUpId !== unit.turns[i + 1].id) {
          invalidConversationRelationships.push(
            `${unit.unitId}:broken_chain_${unit.turns[i].id}->${unit.turns[i + 1].id}`
          );
        }
      }
    }
  }

  const duplicateNormalizedTexts: Array<{ normalizedText: string; ids: string[] }> = [];
  const crossLibraryDuplicateTexts: Array<{
    normalizedText: string;
    originalIds: string[];
    expandedIds: string[];
  }> = [];

  for (const [normalizedText, bucket] of textBuckets.entries()) {
    const allIds = [...bucket.originalIds, ...bucket.expandedIds];
    if (allIds.length > 1) {
      duplicateNormalizedTexts.push({ normalizedText, ids: allIds });
    }
    if (bucket.originalIds.length > 0 && bucket.expandedIds.length > 0) {
      crossLibraryDuplicateTexts.push({
        normalizedText,
        originalIds: bucket.originalIds,
        expandedIds: bucket.expandedIds,
      });
    }
  }

  const perScenarioMap = new Map<CanonicalDialogueScenario, ScenarioAccountingSummary>();
  for (const scenario of ALL_CANONICAL_SCENARIOS) {
    perScenarioMap.set(scenario, {
      scenario,
      totalDialogueRecords: 0,
      atomicRotationUnits: 0,
      zaraSoloRecords: 0,
      ashSoloRecords: 0,
      completeLinkedConversations: 0,
      conversationTurns: 0,
    });
  }

  let zaraSoloRecords = 0;
  let ashSoloRecords = 0;
  let completeLinkedConversations = 0;
  let individualConversationTurns = 0;

  for (const unit of UNIFIED_ROTATION_UNITS) {
    const row = perScenarioMap.get(unit.scenario)!;
    row.atomicRotationUnits += 1;
    row.totalDialogueRecords += unit.turns.length;

    if (unit.kind === 'solo') {
      if (unit.speaker === 'zara') {
        row.zaraSoloRecords += 1;
        zaraSoloRecords += 1;
      } else {
        row.ashSoloRecords += 1;
        ashSoloRecords += 1;
      }
    } else {
      row.completeLinkedConversations += 1;
      row.conversationTurns += unit.turns.length;
      completeLinkedConversations += 1;
      individualConversationTurns += unit.turns.length;
    }
  }

  const valid =
    duplicateIds.length === 0 &&
    missingScenarioAssignments.length === 0 &&
    invalidTriggers.length === 0 &&
    invalidConversationRelationships.length === 0 &&
    unresolvedAnimationIntents.length === 0 &&
    invalidClips.length === 0 &&
    invalidSuggestions.length === 0;

  return {
    valid,
    originalLegacyRecords: ORIGINAL_150_ADAPTED.length,
    originalLegacyThreads: DIALOGUE_THREADS.length,
    expandedRecords: EXPANDED_1000_DIALOGUES.length,
    totalUniqueIds: idSet.size,
    duplicateIds,
    duplicateNormalizedTexts,
    crossLibraryDuplicateTexts,
    missingScenarioAssignments,
    invalidTriggers,
    invalidConversationRelationships,
    unresolvedAnimationIntents,
    invalidClips,
    invalidSuggestions,
    accounting: {
      totalDialogueRecords: ALL_EXTENDED_DIALOGUES.length,
      atomicRotationUnits: UNIFIED_ROTATION_UNITS.length,
      zaraSoloRecords,
      ashSoloRecords,
      completeLinkedConversations,
      individualConversationTurns,
    },
    perScenario: ALL_CANONICAL_SCENARIOS.map((s) => perScenarioMap.get(s)!),
  };
}

export interface DialogueCatalogueValidation {
  valid: boolean;
  totalEntries: number;
  originalCount: number;
  expandedCount: number;
  zaraSoloCount: number;
  ashSoloCount: number;
  conversationTurnCount: number;
  conversationChainCount: number;
  originalThreadCount: number;
  duplicateIds: string[];
  duplicateTexts: string[];
  invalidClips: string[];
  invalidSuggestions: string[];
}

export function validateDialogueCatalogue(): DialogueCatalogueValidation {
  const idSet = new Set<string>();
  const textSet = new Set<string>();
  const duplicateIds: string[] = [];
  const duplicateTexts: string[] = [];
  const invalidClips: string[] = [];
  const invalidSuggestions: string[] = [];

  let zaraSoloCount = 0;
  let ashSoloCount = 0;
  let conversationTurnCount = 0;

  for (const entry of ALL_EXTENDED_DIALOGUES) {
    if (idSet.has(entry.id)) duplicateIds.push(entry.id);
    idSet.add(entry.id);

    const normText = normalizeDialogueText(entry.text);
    if (textSet.has(normText)) duplicateTexts.push(entry.id);
    textSet.add(normText);

    if (!PET_PROFILES[entry.speaker].clips[entry.animationClip]) {
      invalidClips.push(`${entry.id}:${entry.animationClip}`);
    }

    if (entry.suggestion && !SUGGESTION_ACTION_REGISTRY[entry.suggestion.actionId]) {
      invalidSuggestions.push(`${entry.id}:${entry.suggestion.actionId}`);
    }

    if (entry.source === 'expanded') {
      if (entry.dialogueType === 'conversation_turn') {
        conversationTurnCount++;
      } else if (entry.speaker === 'zara') {
        zaraSoloCount++;
      } else {
        ashSoloCount++;
      }
    }
  }

  return {
    valid:
      duplicateIds.length === 0 &&
      duplicateTexts.length === 0 &&
      invalidClips.length === 0 &&
      invalidSuggestions.length === 0,
    totalEntries: ALL_EXTENDED_DIALOGUES.length,
    originalCount: ORIGINAL_150_ADAPTED.length,
    expandedCount: EXPANDED_1000_DIALOGUES.length,
    zaraSoloCount,
    ashSoloCount,
    conversationTurnCount,
    conversationChainCount: EXPANDED_CONVERSATION_CHAINS.length,
    originalThreadCount: DIALOGUE_THREADS.length,
    duplicateIds,
    duplicateTexts,
    invalidClips,
    invalidSuggestions,
  };
}
