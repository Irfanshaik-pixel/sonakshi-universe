import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import {
  CHAMBER_VISITOR_UNAVAILABLE_MESSAGE,
  CODEX_ACCEPTANCE_SECTION,
  CODEX_BOOK_TITLE,
  CODEX_CLAUSES,
  CODEX_FINAL_QUESTION,
  CODEX_NON_YES_RESPONSES,
  CODEX_PASSAGE_SUBTITLE,
  CODEX_PREAMBLE,
  CODEX_VERSION,
} from '../../../shared/chamber/codexContent.ts';
import {
  evaluateV2RequiredYesCheckConstraint,
  isAgreementRowAuthorizedForV2,
  resolveCanonicalFinalQuestionAnswer,
  validateAgreementAcceptanceSubmission,
} from '../agreement.ts';
import { registerChamberRoutes } from '../routes.ts';
import {
  acceptThresholdAgreement,
  persistThresholdAgreementTx,
} from '../service.ts';
import { DatabaseUnavailableError } from '../../db/pool.ts';
import {
  createInitialActorStates,
  SCENE_ANCHORS_BY_ZONE,
  startAtriumArrivalWalk,
} from '../../../src/components/secret-chamber/companions/ChamberCompanionDirector.ts';
import { sanitizeVisitorChamberMessage } from '../../../src/lib/chamberApi.ts';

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

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

async function main() {
  await runTest(
    '1. First Threshold screen opens on clean Invitation only (no Codex, clauses, checkboxes, placeholders, DB status, or Zara & Ash)',
    () => {
      const landingSrc = readWorkspaceFile(
        'src/components/secret-chamber/SecretChamberLanding.tsx'
      );

      assert.ok(landingSrc.includes("useState<ThresholdScreen>('invitation')"));
      assert.ok(landingSrc.includes('THE SECRET CHAMBER'));
      assert.ok(landingSrc.includes('ENTER THE CHAMBER'));
      assert.ok(landingSrc.includes('RETURN TO BIRTHDAY ARCHIVE'));
      assert.ok(landingSrc.includes("screen === 'invitation' ?"));
      assert.ok(landingSrc.includes('<ThresholdAgreementBook'));

      assert.equal(landingSrc.includes('useOptionalChamberCompanions'), false);
      assert.equal(landingSrc.includes('useChamberCompanions'), false);
      assert.equal(landingSrc.includes('ChamberCompanionStage'), false);
      assert.equal(landingSrc.includes('threshold_enter'), false);
      assert.equal(/Awaiting Irfan|PostgreSQL|DATABASE_URL|Render|0 \/ 6/i.test(landingSrc), false);
    }
  );

  await runTest(
    '2. Codex Tome renders verbatim Five Conditions of Passage, A QUESTION BEFORE ENTRY heading, four explicit choices, and calm verbatim non-yes notices',
    () => {
      const bookSrc = readWorkspaceFile(
        'src/components/secret-chamber/threshold/ThresholdAgreementBook.tsx'
      );

      assert.equal(CODEX_VERSION, 'codex-v2-required-yes');
      assert.equal(CODEX_BOOK_TITLE, 'THE CODEX OF ENTRY');
      assert.equal(CODEX_PASSAGE_SUBTITLE, 'Five Conditions of Passage');
      assert.equal(CODEX_CLAUSES.length, 5);
      assert.ok(CODEX_PREAMBLE.includes('Before these doors open, there are five things worth understanding.'));
      assert.ok(
        CODEX_CLAUSES[0].heading === 'CLAUSE I — THE CLAUSE OF HONEST UNDERSTANDING' &&
          CODEX_CLAUSES[0].paragraphs[0] === 'Honesty shall always stand above assumption.'
      );
      assert.ok(
        CODEX_CLAUSES[4].heading === 'CLAUSE V — THE CLAUSE OF GROWING TOGETHER' &&
          CODEX_CLAUSES[4].principle.includes('Walk alongside one another when both choose to')
      );
      assert.equal(CODEX_FINAL_QUESTION.sectionHeading, 'A QUESTION BEFORE ENTRY');
      assert.equal(CODEX_FINAL_QUESTION.prompt, 'Do you like Irfan?');
      assert.equal(CODEX_FINAL_QUESTION.required, true);
      assert.deepEqual(
        CODEX_FINAL_QUESTION.options.map((o) => o.id),
        ['yes', 'no', 'unsure', 'prefer_not_to_answer']
      );
      assert.equal(CODEX_NON_YES_RESPONSES.no.heading, 'A Little Something Before You Leave');
      assert.equal(CODEX_NON_YES_RESPONSES.unsure.heading, "There's No Need to Rush");
      assert.ok(
        CODEX_NON_YES_RESPONSES.prefer_not_to_answer.paragraphs[0].includes(
          "That's completely okay. You don't have to answer."
        )
      );
      assert.equal(
        CODEX_ACCEPTANCE_SECTION.checkboxLabel,
        'I have read and agree to the Five Conditions of Passage.'
      );

      assert.ok(bookSrc.includes("finalQuestionAnswer === 'yes'"));
      assert.ok(bookSrc.includes('CODEX_NON_YES_RESPONSES'));
      assert.ok(bookSrc.includes('Return to Threshold'));
      assert.ok(bookSrc.includes('Return to Birthday Archive'));
      assert.equal(bookSrc.includes('OPTIONAL'), false);
      assert.equal(/Awaiting Irfan|PostgreSQL|DATABASE_URL|Render|owner-inscription/i.test(bookSrc), false);
    }
  );

  await runTest(
    '3. Strict codex-v2-required-yes validation accepts Yes + 5 clauses + confirmation and rejects no/unsure/prefer_not_to_answer/null/missing/forged/conflicting payloads',
    () => {
      const fullClauses = ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'];

      const okYes = validateAgreementAcceptanceSubmission({
        clausesVersion: CODEX_VERSION,
        acceptedClauseIds: fullClauses,
        acceptanceConfirmed: true,
        finalQuestionAnswer: 'yes',
      });
      assert.equal(okYes.ok, true);
      if (okYes.ok) {
        assert.equal(okYes.finalQuestionAnswer, 'yes');
        assert.equal(okYes.legacyLikedIrfan, true);
      }

      for (const badAnswer of ['no', 'unsure', 'prefer_not_to_answer', null, undefined] as const) {
        const res = validateAgreementAcceptanceSubmission({
          clausesVersion: CODEX_VERSION,
          acceptedClauseIds: fullClauses,
          acceptanceConfirmed: true,
          finalQuestionAnswer: badAnswer,
        });
        assert.equal(res.ok, false, `Expected ${String(badAnswer)} to be rejected`);
      }

      // Forged likedIrfan: true with non-yes or omitted canonical field MUST fail
      const forgedWithNo = resolveCanonicalFinalQuestionAnswer({
        finalQuestionAnswer: 'no',
        likedIrfan: true,
      });
      assert.equal(forgedWithNo.ok, false);
      if (!forgedWithNo.ok) assert.equal(forgedWithNo.code, 'CONFLICTING_FINAL_QUESTION_VALUE');

      const forgedWithoutCanonical = validateAgreementAcceptanceSubmission({
        clausesVersion: CODEX_VERSION,
        acceptedClauseIds: fullClauses,
        acceptanceConfirmed: true,
        likedIrfan: true,
      });
      assert.equal(forgedWithoutCanonical.ok, false);
      if (!forgedWithoutCanonical.ok) {
        assert.equal(forgedWithoutCanonical.code, 'CANONICAL_FINAL_QUESTION_REQUIRED');
      }

      // Missing clause & missing acceptance confirmation
      const missingClause = validateAgreementAcceptanceSubmission({
        clausesVersion: CODEX_VERSION,
        acceptedClauseIds: fullClauses.slice(0, 4),
        acceptanceConfirmed: true,
        finalQuestionAnswer: 'yes',
      });
      assert.equal(missingClause.ok, false);

      const missingConfirm = validateAgreementAcceptanceSubmission({
        clausesVersion: CODEX_VERSION,
        acceptedClauseIds: fullClauses,
        acceptanceConfirmed: false,
        finalQuestionAnswer: 'yes',
      });
      assert.equal(missingConfirm.ok, false);

      // Zero legacy grandfathering on authorization check
      assert.equal(
        isAgreementRowAuthorizedForV2({
          clauses_version: 'threshold-v1-published',
          accepted_clause_ids: fullClauses,
          final_question_answer: 'yes',
          liked_irfan: true,
          acceptance_confirmed: true,
        }),
        false
      );
      assert.equal(
        isAgreementRowAuthorizedForV2({
          clauses_version: CODEX_VERSION,
          accepted_clause_ids: fullClauses,
          final_question_answer: 'yes',
          liked_irfan: true,
          acceptance_confirmed: true,
        }),
        true
      );
    }
  );

  await runTest(
    '4. Migration 003 defines NULL-safe CHECK constraint & immutable append-only history, verified logically against yes/no/unsure/prefer_not_to_answer/NULL',
    () => {
      const sql003 = readWorkspaceFile(
        'server/db/migrations/003_chamber_codex_required_yes_policy.sql'
      );
      assert.ok(sql003.includes('CREATE TABLE IF NOT EXISTS chamber_agreement_history'));
      assert.ok(sql003.includes('source_agreement_id UUID NOT NULL UNIQUE'));
      assert.ok(sql003.includes('trg_chamber_agreement_history_immutable'));
      assert.ok(sql003.includes('BEFORE UPDATE OR DELETE ON chamber_agreement_history'));
      assert.ok(sql003.includes("final_question_answer IS NOT DISTINCT FROM 'yes'"));
      assert.ok(sql003.includes('AND liked_irfan IS TRUE'));
      assert.ok(sql003.includes('AND acceptance_confirmed IS TRUE'));
      const sql003NoComments = sql003.replace(/--.*$/gm, '');
      assert.equal(sql003NoComments.includes('NOT VALID'), false);

      // Verify NULL-safe constraint across all 5 values for v2
      assert.equal(
        evaluateV2RequiredYesCheckConstraint({
          clauses_version: 'codex-v2-required-yes',
          final_question_answer: 'yes',
          liked_irfan: true,
          acceptance_confirmed: true,
        }),
        true
      );
      for (const bad of ['no', 'unsure', 'prefer_not_to_answer', null, undefined] as const) {
        assert.equal(
          evaluateV2RequiredYesCheckConstraint({
            clauses_version: 'codex-v2-required-yes',
            final_question_answer: bad,
            liked_irfan: true,
            acceptance_confirmed: true,
          }),
          false,
          `Constraint must reject ${String(bad)} under v2`
        );
      }
      // Historical legacy rows remain valid under their original version
      assert.equal(
        evaluateV2RequiredYesCheckConstraint({
          clauses_version: 'threshold-v1-published',
          final_question_answer: null,
          liked_irfan: null,
          acceptance_confirmed: true,
        }),
        true
      );
    }
  );

  await runTest(
    '5. persistThresholdAgreementTx archives legacy row verbatim before updating active row, skips archiving active v2 rows, and avoids duplicate history',
    async () => {
      const legacyRow = {
        id: 'legacy-uuid-123',
        profile_id: 'prof-1',
        clauses_version: 'threshold-v1-published',
        accepted_clause_ids: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
        final_question_answer: 'unsure',
        liked_irfan: false,
        acceptance_confirmed: true,
        accepted_at: new Date('2026-12-01T10:00:00Z'),
      };

      const calls: Array<{ sql: string; params: unknown[] | undefined }> = [];
      let currentRow: typeof legacyRow | null = legacyRow;
      const historyMap = new Map<string, unknown[]>();

      const mockClient = {
        query: (async (sql: string, params?: unknown[]) => {
          calls.push({ sql, params });
          if (sql.includes('SELECT id, profile_id, clauses_version')) {
            return { rows: currentRow ? [currentRow] : [], rowCount: currentRow ? 1 : 0 };
          }
          if (sql.includes('INSERT INTO chamber_agreement_history')) {
            const sourceId = String(params?.[0]);
            if (!historyMap.has(sourceId)) historyMap.set(sourceId, params ?? []);
            return { rows: [], rowCount: 1 };
          }
          if (sql.includes('INSERT INTO chamber_agreements')) {
            currentRow = {
              id: 'legacy-uuid-123',
              profile_id: String(params?.[0]),
              clauses_version: String(params?.[1]),
              accepted_clause_ids: JSON.parse(String(params?.[2])),
              final_question_answer: String(params?.[3]),
              liked_irfan: Boolean(params?.[4]),
              acceptance_confirmed: true,
              accepted_at: new Date('2026-12-26T08:00:00Z'),
            };
            return { rows: [], rowCount: 1 };
          }
          return { rows: [], rowCount: 1 };
        }) as unknown as Parameters<typeof persistThresholdAgreementTx>[0]['query'],
      };

      // First upgrade archives legacy row BEFORE updating chamber_agreements
      const first = await persistThresholdAgreementTx(mockClient, {
        profileId: 'prof-1',
        clausesVersion: CODEX_VERSION,
        acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
        finalQuestionAnswer: 'yes',
        legacyLikedIrfan: true,
      });
      assert.equal(first.archivedLegacyId, 'legacy-uuid-123');
      const archiveIdx = calls.findIndex((c) => c.sql.includes('INSERT INTO chamber_agreement_history'));
      const updateIdx = calls.findIndex((c) => c.sql.includes('INSERT INTO chamber_agreements'));
      assert.ok(archiveIdx >= 0 && updateIdx > archiveIdx);
      assert.equal(historyMap.size, 1);

      // Replay with active v2 row does NOT archive v2 or duplicate history
      calls.length = 0;
      const second = await persistThresholdAgreementTx(mockClient, {
        profileId: 'prof-1',
        clausesVersion: CODEX_VERSION,
        acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
        finalQuestionAnswer: 'yes',
        legacyLikedIrfan: true,
      });
      assert.equal(second.archivedLegacyId, null);
      assert.equal(
        calls.some((c) => c.sql.includes('INSERT INTO chamber_agreement_history')),
        false
      );
      assert.equal(historyMap.size, 1);
    }
  );

  await runTest(
    '6. HTTP POST /api/chamber/agreement/accept rejects non-yes with 400 before DB and fails closed with 503 when DATABASE_URL is absent',
    async () => {
      await assert.rejects(
        () =>
          acceptThresholdAgreement('visitor-fail-closed', {
            clausesVersion: CODEX_VERSION,
            acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
            acceptanceConfirmed: true,
            finalQuestionAnswer: 'yes',
          }),
        DatabaseUnavailableError
      );

      const app = express();
      app.use(express.json());
      registerChamberRoutes(app, {
        resolveUniverseSessionValid: () => true,
        isSameOriginMutation: () => true,
        signingSecret: 'test-signing-secret-over-32-characters-long',
        isProduction: false,
      });

      const server = await new Promise<http.Server>((resolve) => {
        const srv = app.listen(0, () => resolve(srv));
      });

      try {
        const address = server.address();
        assert.ok(address && typeof address === 'object');
        const baseUrl = `http://127.0.0.1:${address.port}`;

        // Non-yes choices rejected with 400 BEFORE DB check
        for (const nonYes of ['no', 'unsure', 'prefer_not_to_answer', null] as const) {
          const resp = await fetch(`${baseUrl}/api/chamber/agreement/accept`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              clausesVersion: CODEX_VERSION,
              acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
              acceptanceConfirmed: true,
              finalQuestionAnswer: nonYes,
            }),
          });
          assert.equal(resp.status, 400);
        }

        // Valid Yes reaches DB layer and fails closed with calm 503 message
        const yesResp = await fetch(`${baseUrl}/api/chamber/agreement/accept`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clausesVersion: CODEX_VERSION,
            acceptedClauseIds: ['clause-1', 'clause-2', 'clause-3', 'clause-4', 'clause-5'],
            acceptanceConfirmed: true,
            finalQuestionAnswer: 'yes',
          }),
        });
        assert.equal(yesResp.status, 503);
        const body = (await yesResp.json()) as { code?: string; error?: string };
        assert.equal(body.code, 'DB_UNAVAILABLE');
        assert.equal(body.error, CHAMBER_VISITOR_UNAVAILABLE_MESSAGE);
      } finally {
        await new Promise<void>((resolve, reject) =>
          server.close((err) => (err ? reject(err) : resolve()))
        );
      }

      assert.equal(
        sanitizeVisitorChamberMessage('PostgreSQL DATABASE_URL connection failed (503)'),
        CHAMBER_VISITOR_UNAVAILABLE_MESSAGE
      );
    }
  );

  await runTest(
    '7. Zara & Ash remain absent from Threshold and inhabit Grand Atrium / Wing / Trial architecture without dashboard card or toolbars',
    () => {
      assert.equal(SCENE_ANCHORS_BY_ZONE.threshold.length, 0);
      assert.ok(SCENE_ANCHORS_BY_ZONE.atrium.length >= 3);
      assert.ok(SCENE_ANCHORS_BY_ZONE['wing-entrance'].length >= 2);
      assert.ok(SCENE_ANCHORS_BY_ZONE['wing-trial'].length >= 2);

      const initial = createInitialActorStates(50_000);
      const arrival = startAtriumArrivalWalk(initial, 51_000);
      assert.equal(arrival.zara.behavior, 'walking');
      assert.equal(arrival.ash.behavior, 'walking');

      const stageSrc = readWorkspaceFile(
        'src/components/secret-chamber/companions/ChamberCompanionStage.tsx'
      );
      assert.ok(stageSrc.includes("sceneContext.zone === 'threshold'"));
      assert.equal(stageSrc.includes('Call Together'), false);

      const atriumSceneSrc = readWorkspaceFile(
        'src/components/secret-chamber/atrium/AtriumArchitectureScene.tsx'
      );
      assert.ok(atriumSceneSrc.includes('<CompanionSanctuaryAlcove />'));

      const hubSrc = readWorkspaceFile('src/components/secret-chamber/ChamberHub.tsx');
      assert.equal(hubSrc.includes('<CompanionSanctuaryAlcove'), false);
      assert.ok(hubSrc.includes('justEnteredChamber'));
      assert.ok(hubSrc.includes('arriveInAtrium'));
    }
  );

  console.log(`\nAll ${passed} Threshold & Architectural Companion UX tests passed!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
