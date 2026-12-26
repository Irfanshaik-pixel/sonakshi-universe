import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CHAMBER_AGREEMENT_CONFIG,
  isAgreementReadyForActivation,
  validateAgreementAcceptanceSubmission,
} from '../agreement.ts';
import {
  CHAMBER_LEVEL_DISTRIBUTION,
  CHAMBER_WINGS_REGISTRY,
  TOTAL_MAIN_LEVELS,
} from '../registry.ts';
import { buildUnconfiguredChamberState } from '../service.ts';
import {
  extractChamberVisitorKey,
  generateVisitorKey,
  signChamberVisitorCookieValue,
} from '../session.ts';
import type { ChamberAgreementConfig } from '../types.ts';
import {
  CHAMBER_EXPECTED_DISTRIBUTION,
  CHAMBER_TOTAL_MAIN_LEVELS,
} from '../../../src/data/chamberStructure.ts';
import { CHAMBER_AGREEMENT_FALLBACK } from '../../../src/data/chamberAgreement.ts';

let passed = 0;

function runTest(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

runTest('5-Wing exact distribution is 7 + 5 + 5 + 5 + 7 = 29 main levels', () => {
  assert.equal(CHAMBER_WINGS_REGISTRY.length, 5);
  assert.deepEqual(
    CHAMBER_WINGS_REGISTRY.map((w) => w.levelCount),
    [7, 5, 5, 5, 7]
  );
  assert.deepEqual(CHAMBER_LEVEL_DISTRIBUTION, [7, 5, 5, 5, 7]);
  assert.deepEqual(CHAMBER_EXPECTED_DISTRIBUTION, [7, 5, 5, 5, 7]);

  const summed = CHAMBER_WINGS_REGISTRY.reduce((sum, w) => sum + w.levels.length, 0);
  assert.equal(summed, 29);
  assert.equal(TOTAL_MAIN_LEVELS, 29);
  assert.equal(CHAMBER_TOTAL_MAIN_LEVELS, 29);

  for (const wing of CHAMBER_WINGS_REGISTRY) {
    assert.equal(wing.levels.length, wing.levelCount);
    wing.levels.forEach((lvl, idx) => {
      assert.equal(lvl.levelNumber, idx + 1);
      assert.equal(lvl.wingId, wing.wingId);
    });
  }
});

runTest('Wing IV is published as the five-chapter Irfan Trials while Wing V remains awaiting_owner_content', () => {
  const wing4 = CHAMBER_WINGS_REGISTRY.find((w) => w.wingId === 4);
  const wing5 = CHAMBER_WINGS_REGISTRY.find((w) => w.wingId === 5);
  assert.ok(wing4);
  assert.ok(wing5);
  assert.equal(wing4.contentReadiness, 'published');
  assert.equal(wing4.levels.length, 5);
  assert.ok(wing4.levels.every((l) => l.mechanicTag === 'irfan-exam' && l.contentReadiness === 'published'));
  assert.equal(wing5.contentReadiness, 'awaiting_owner_content');
  assert.ok(wing5.levels.some((l) => l.mechanicTag === 'witnesses-archive'));
});

runTest('Threshold agreement exposes published Five Conditions of Passage under codex-v2-required-yes requiring Yes', () => {
  assert.equal(CHAMBER_AGREEMENT_CONFIG.version, 'codex-v2-required-yes');
  assert.equal(CHAMBER_AGREEMENT_CONFIG.clausesPublished, true);
  assert.equal(isAgreementReadyForActivation(CHAMBER_AGREEMENT_CONFIG), true);
  assert.equal(CHAMBER_AGREEMENT_FALLBACK.clausesPublished, true);
  assert.equal(CHAMBER_AGREEMENT_CONFIG.clauses.length, 5);
  assert.equal(CHAMBER_AGREEMENT_FALLBACK.finalQuestion.sectionHeading, 'A QUESTION BEFORE ENTRY');
  assert.equal(CHAMBER_AGREEMENT_FALLBACK.finalQuestion.prompt, 'Do you like Irfan?');
  assert.equal(CHAMBER_AGREEMENT_FALLBACK.finalQuestion.required, true);
  assert.deepEqual(
    CHAMBER_AGREEMENT_FALLBACK.finalQuestion.options.map((o) => o.id),
    ['yes', 'no', 'unsure', 'prefer_not_to_answer']
  );

  const validYes = validateAgreementAcceptanceSubmission({
    clausesVersion: 'codex-v2-required-yes',
    acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
    acceptanceConfirmed: true,
    finalQuestionAnswer: 'yes',
  });
  assert.equal(validYes.ok, true);

  for (const choice of ['no', 'unsure', 'prefer_not_to_answer', null] as const) {
    const rejected = validateAgreementAcceptanceSubmission({
      clausesVersion: 'codex-v2-required-yes',
      acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
      acceptanceConfirmed: true,
      finalQuestionAnswer: choice,
    });
    assert.equal(rejected.ok, false, `Should reject non-yes answer ${String(choice)}`);
  }
});

runTest('Published v2 agreement rejects missing clause, missing acceptance confirmation, forged likedIrfan, or conflicting values', () => {
  const customPublishedConfig: ChamberAgreementConfig = {
    ...CHAMBER_AGREEMENT_CONFIG,
    version: 'codex-v2-required-yes',
    clausesPublished: true,
  };

  const missingClause = validateAgreementAcceptanceSubmission(
    {
      clausesVersion: 'codex-v2-required-yes',
      acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4'],
      acceptanceConfirmed: true,
      finalQuestionAnswer: 'yes',
    },
    customPublishedConfig
  );
  assert.equal(missingClause.ok, false);

  const missingAcceptance = validateAgreementAcceptanceSubmission(
    {
      clausesVersion: 'codex-v2-required-yes',
      acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
      acceptanceConfirmed: false,
      finalQuestionAnswer: 'yes',
    },
    customPublishedConfig
  );
  assert.equal(missingAcceptance.ok, false);

  const forgedLegacyOnly = validateAgreementAcceptanceSubmission(
    {
      clausesVersion: 'codex-v2-required-yes',
      acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
      acceptanceConfirmed: true,
      likedIrfan: true,
    },
    customPublishedConfig
  );
  assert.equal(forgedLegacyOnly.ok, false);
  if (!forgedLegacyOnly.ok) {
    assert.equal(forgedLegacyOnly.code, 'CANONICAL_FINAL_QUESTION_REQUIRED');
  }

  const conflicting = validateAgreementAcceptanceSubmission(
    {
      clausesVersion: 'codex-v2-required-yes',
      acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
      acceptanceConfirmed: true,
      finalQuestionAnswer: 'no',
      likedIrfan: true,
    },
    customPublishedConfig
  );
  assert.equal(conflicting.ok, false);
  if (!conflicting.ok) {
    assert.equal(conflicting.code, 'CONFLICTING_FINAL_QUESTION_VALUE');
  }
});

runTest('Unconfigured PostgreSQL state fails closed with all 5 wings and halls locked', () => {
  const state = buildUnconfiguredChamberState('Test unconfigured');
  assert.equal(state.backendConnected, false);
  assert.equal(state.agreement.accepted, false);
  assert.equal(state.sealsEarnedCount, 0);
  assert.equal(state.totalMainLevels, 29);
  assert.equal(state.convergenceHall.unlockStatus, 'locked');
  assert.equal(state.finalChamber.unlockStatus, 'locked');
  for (const w of state.wings) {
    assert.equal(w.unlockStatus, 'locked');
    assert.equal(w.sealEarned, false);
    for (const lvl of w.levels) {
      assert.equal(lvl.unlockStatus, 'locked');
    }
  }
});

runTest('Signed chamber visitor cookie validates cleanly and rejects tampering', () => {
  const secret = 'test-secret-key-at-least-32-characters-long';
  const visitorKey = generateVisitorKey();
  const signed = signChamberVisitorCookieValue(visitorKey, secret);

  const extracted = extractChamberVisitorKey(
    { headers: { cookie: `chamber_profile=${encodeURIComponent(signed)}` } } as never,
    secret
  );
  assert.equal(extracted, visitorKey);

  const tampered = `${signed.slice(0, -3)}xxx`;
  const rejected = extractChamberVisitorKey(
    { headers: { cookie: `chamber_profile=${encodeURIComponent(tampered)}` } } as never,
    secret
  );
  assert.equal(rejected, null);
});

runTest('SQL migration schema contains all required tables and 7+5+5+5+7 checks', () => {
  const sqlPath = path.resolve(process.cwd(), 'server/db/migrations/001_chamber_init.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  for (const table of [
    'chamber_profiles',
    'chamber_agreements',
    'chamber_wing_states',
    'chamber_level_states',
    'chamber_witness_archives',
    'chamber_secret_keys',
    'chamber_attempt_logs',
    'chamber_companion_state',
  ]) {
    assert.ok(sql.includes(table), `Missing table ${table}`);
  }
  assert.ok(sql.includes('level_number BETWEEN 1 AND 7'));
  assert.ok(sql.includes('level_number BETWEEN 1 AND 5'));
});

console.log(`\nAll ${passed} Phase 1 Secret Chamber tests passed!`);
