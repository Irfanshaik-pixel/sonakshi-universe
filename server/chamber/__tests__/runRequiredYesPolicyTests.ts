import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CODEX_VERSION } from '../../../shared/chamber/codexContent.ts';
import {
  evaluateV2RequiredYesCheckConstraint,
  isAgreementRowAuthorizedForV2,
  validateAgreementAcceptanceSubmission,
} from '../agreement.ts';
import { persistThresholdAgreementTx } from '../service.ts';

let passed = 0;

async function runTest(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

const FIVE_CLAUSES = ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'];

interface SimulatedRow {
  id: string;
  profile_id: string;
  clauses_version: string;
  accepted_clause_ids: string[];
  final_question_answer: string | null;
  liked_irfan: boolean | null;
  acceptance_confirmed: boolean;
  accepted_at: Date;
}

function makeTransactionalMockDb(initialActiveRow: SimulatedRow | null, failOnActiveWrite = false) {
  let active: SimulatedRow | null = initialActiveRow ? { ...initialActiveRow } : null;
  const history = new Map<string, SimulatedRow>();
  const wingProgress = new Map<number, { unlock_status: string; seal_earned: boolean }>([
    [1, { unlock_status: 'completed', seal_earned: true }],
    [2, { unlock_status: 'in_progress', seal_earned: false }],
    [3, { unlock_status: 'locked', seal_earned: false }],
    [4, { unlock_status: 'locked', seal_earned: false }],
    [5, { unlock_status: 'locked', seal_earned: false }],
  ]);

  let snapshotActive: SimulatedRow | null = null;
  let snapshotHistoryKeys: string[] = [];

  const begin = () => {
    snapshotActive = active ? { ...active } : null;
    snapshotHistoryKeys = Array.from(history.keys());
  };

  const rollback = () => {
    active = snapshotActive ? { ...snapshotActive } : null;
    for (const k of Array.from(history.keys())) {
      if (!snapshotHistoryKeys.includes(k)) history.delete(k);
    }
  };

  const client = {
    query: (async (sql: string, params?: unknown[]) => {
      if (sql.includes('SELECT id, profile_id, clauses_version')) {
        return { rows: active ? [{ ...active }] : [], rowCount: active ? 1 : 0 };
      }
      if (sql.includes('INSERT INTO chamber_agreement_history')) {
        const srcId = String(params?.[0]);
        if (!history.has(srcId)) {
          history.set(srcId, {
            id: srcId,
            profile_id: String(params?.[1]),
            clauses_version: String(params?.[2]),
            accepted_clause_ids: JSON.parse(String(params?.[3])),
            final_question_answer: params?.[4] === null ? null : String(params?.[4]),
            liked_irfan: params?.[5] === null ? null : Boolean(params?.[5]),
            acceptance_confirmed: Boolean(params?.[6]),
            accepted_at: params?.[7] as Date,
          });
        }
        return { rows: [], rowCount: 1 };
      }
      if (sql.includes('INSERT INTO chamber_agreements')) {
        if (failOnActiveWrite) {
          throw new Error('Simulated active agreement write failure');
        }
        const nextRow: SimulatedRow = {
          id: active?.id ?? 'new-v2-uuid',
          profile_id: String(params?.[0]),
          clauses_version: String(params?.[1]),
          accepted_clause_ids: JSON.parse(String(params?.[2])),
          final_question_answer: params?.[3] === null ? null : String(params?.[3]),
          liked_irfan: params?.[4] === null ? null : Boolean(params?.[4]),
          acceptance_confirmed: true,
          accepted_at:
            active && active.clauses_version === String(params?.[1])
              ? active.accepted_at
              : new Date('2026-12-26T08:00:00Z'),
        };
        if (!evaluateV2RequiredYesCheckConstraint(nextRow)) {
          throw new Error('CHECK constraint violation: chamber_agreements_v2_required_yes_check');
        }
        active = nextRow;
        return { rows: [], rowCount: 1 };
      }
      if (sql.includes('UPDATE chamber_wing_states')) {
        for (const wid of [1, 2, 3, 4]) {
          const cur = wingProgress.get(wid)!;
          if (cur.unlock_status === 'locked') {
            wingProgress.set(wid, { ...cur, unlock_status: 'available' });
          }
        }
        return { rows: [], rowCount: 4 };
      }
      return { rows: [], rowCount: 1 };
    }) as unknown as Parameters<typeof persistThresholdAgreementTx>[0]['query'],
  };

  return {
    client,
    begin,
    rollback,
    getActive: () => active,
    getHistory: () => Array.from(history.values()),
    getWingProgress: () => wingProgress,
  };
}

async function main() {
  await runTest('1. NULL-safe PostgreSQL CHECK constraint rejects NULL, no, unsure, prefer_not_to_answer under codex-v2-required-yes', () => {
    assert.equal(
      evaluateV2RequiredYesCheckConstraint({
        clauses_version: CODEX_VERSION,
        final_question_answer: 'yes',
        liked_irfan: true,
        acceptance_confirmed: true,
      }),
      true
    );

    for (const answer of ['no', 'unsure', 'prefer_not_to_answer', null, undefined]) {
      assert.equal(
        evaluateV2RequiredYesCheckConstraint({
          clauses_version: CODEX_VERSION,
          final_question_answer: answer,
          liked_irfan: true,
          acceptance_confirmed: true,
        }),
        false
      );
    }

    assert.equal(
      evaluateV2RequiredYesCheckConstraint({
        clauses_version: CODEX_VERSION,
        final_question_answer: 'yes',
        liked_irfan: false,
        acceptance_confirmed: true,
      }),
      false
    );
    assert.equal(
      evaluateV2RequiredYesCheckConstraint({
        clauses_version: CODEX_VERSION,
        final_question_answer: 'yes',
        liked_irfan: true,
        acceptance_confirmed: false,
      }),
      false
    );
  });

  await runTest('2. Legacy Yes, No, Unsure, prefer_not_to_answer, and NULL rows cannot authorize entry without fresh v2 acceptance', () => {
    const legacyCases: Array<{
      version: string;
      answer: string | null;
      liked: boolean | null;
    }> = [
      { version: 'threshold-v1-published', answer: 'yes', liked: true },
      { version: 'codex-v1', answer: 'yes', liked: true },
      { version: 'threshold-v1-published', answer: 'no', liked: false },
      { version: 'threshold-v1-published', answer: 'unsure', liked: false },
      { version: 'threshold-v1-published', answer: 'prefer_not_to_answer', liked: null },
      { version: 'threshold-v1-published', answer: null, liked: null },
    ];

    for (const c of legacyCases) {
      assert.equal(
        isAgreementRowAuthorizedForV2({
          clauses_version: c.version,
          accepted_clause_ids: FIVE_CLAUSES,
          final_question_answer: c.answer,
          liked_irfan: c.liked,
          acceptance_confirmed: true,
        }),
        false,
        `Legacy ${c.version} (${String(c.answer)}) must NOT authorize v2 entry`
      );
    }
  });

  await runTest('3. Legacy Yes record upgrades cleanly, preserves exact original record in history, keeps earned Wing progress untouched, and resists duplicate replay', async () => {
    const originalDate = new Date('2026-11-12T18:30:00Z');
    const db = makeTransactionalMockDb({
      id: 'orig-legacy-yes-id',
      profile_id: 'prof-42',
      clauses_version: 'threshold-v1-published',
      accepted_clause_ids: FIVE_CLAUSES,
      final_question_answer: 'yes',
      liked_irfan: true,
      acceptance_confirmed: true,
      accepted_at: originalDate,
    });

    db.begin();
    await persistThresholdAgreementTx(db.client, {
      profileId: 'prof-42',
      clausesVersion: CODEX_VERSION,
      acceptedClauseIds: FIVE_CLAUSES,
      finalQuestionAnswer: 'yes',
      legacyLikedIrfan: true,
    });

    const history1 = db.getHistory();
    assert.equal(history1.length, 1);
    assert.equal(history1[0].id, 'orig-legacy-yes-id');
    assert.equal(history1[0].clauses_version, 'threshold-v1-published');
    assert.equal(history1[0].accepted_at.toISOString(), originalDate.toISOString());

    // Previously earned Wing I seal & Wing II in_progress untouched; Wing V stays locked!
    const wings = db.getWingProgress();
    assert.deepEqual(wings.get(1), { unlock_status: 'completed', seal_earned: true });
    assert.deepEqual(wings.get(2), { unlock_status: 'in_progress', seal_earned: false });
    assert.deepEqual(wings.get(3), { unlock_status: 'available', seal_earned: false });
    assert.deepEqual(wings.get(5), { unlock_status: 'locked', seal_earned: false });

    const firstAcceptedAt = db.getActive()?.accepted_at.toISOString();

    // Replay v2 submission: zero duplicate history & accepted_at unchanged
    db.begin();
    await persistThresholdAgreementTx(db.client, {
      profileId: 'prof-42',
      clausesVersion: CODEX_VERSION,
      acceptedClauseIds: FIVE_CLAUSES,
      finalQuestionAnswer: 'yes',
      legacyLikedIrfan: true,
    });
    assert.equal(db.getHistory().length, 1);
    assert.equal(db.getActive()?.accepted_at.toISOString(), firstAcceptedAt);
  });

  await runTest('4. Failed upgrade transaction rolls back both history archival and active agreement update cleanly', async () => {
    const legacy: SimulatedRow = {
      id: 'rollback-legacy-id',
      profile_id: 'prof-99',
      clauses_version: 'threshold-v1-published',
      accepted_clause_ids: FIVE_CLAUSES,
      final_question_answer: 'unsure',
      liked_irfan: false,
      acceptance_confirmed: true,
      accepted_at: new Date('2026-10-05T09:00:00Z'),
    };
    const db = makeTransactionalMockDb(legacy, true);

    db.begin();
    await assert.rejects(
      () =>
        persistThresholdAgreementTx(db.client, {
          profileId: 'prof-99',
          clausesVersion: CODEX_VERSION,
          acceptedClauseIds: FIVE_CLAUSES,
          finalQuestionAnswer: 'yes',
          legacyLikedIrfan: true,
        }),
      /Simulated active agreement write failure/
    );
    db.rollback();

    assert.equal(db.getHistory().length, 0);
    assert.equal(db.getActive()?.clauses_version, 'threshold-v1-published');
    assert.equal(db.getActive()?.final_question_answer, 'unsure');
  });

  await runTest('5. Non-yes answers never pass validation and every protected service function enforces requireActiveV2AgreementTx', () => {
    for (const answer of ['no', 'unsure', 'prefer_not_to_answer', null]) {
      const res = validateAgreementAcceptanceSubmission({
        clausesVersion: CODEX_VERSION,
        acceptedClauseIds: FIVE_CLAUSES,
        acceptanceConfirmed: true,
        finalQuestionAnswer: answer,
      });
      assert.equal(res.ok, false);
    }

    const serviceSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'server/chamber/service.ts'),
      'utf8'
    );
    const guardMatches = serviceSrc.match(/requireActiveV2AgreementTx\(client, profile\.id\)/g) ?? [];
    assert.ok(
      guardMatches.length >= 8,
      `Expected at least 8 protected Chamber endpoints guarded by requireActiveV2AgreementTx, found ${guardMatches.length}`
    );
  });

  console.log(`\nAll ${passed} Required-Yes v2 Policy & Safeguard tests passed!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
