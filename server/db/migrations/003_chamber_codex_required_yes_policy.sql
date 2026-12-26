-- Policy v2: Required "Yes, I do." acceptance (codex-v2-required-yes)
-- Safeguards:
--   1. Preserves ALL legacy agreement rows untouched (never deletes, never fabricates 'yes').
--   2. Creates immutable, append-only chamber_agreement_history with UNIQUE source_agreement_id
--      to archive legacy agreements verbatim before upgrading to codex-v2-required-yes.
--   3. Enforces a validated NULL-safe CHECK constraint using IS NOT DISTINCT FROM 'yes'
--      so NULL, 'no', 'unsure', and 'prefer_not_to_answer' can never satisfy v2 acceptance.
--   4. Preserves UNIQUE(profile_id), foreign keys, and all existing Chamber progression tables.
--
-- Manual Rollback Reference (do NOT drop historical data):
--   ALTER TABLE chamber_agreements DROP CONSTRAINT IF EXISTS chamber_agreements_v2_required_yes_check;
--   (Historical rows in chamber_agreement_history remain intact for auditability.)

CREATE TABLE IF NOT EXISTS chamber_agreement_history (
  history_id BIGSERIAL PRIMARY KEY,
  source_agreement_id UUID NOT NULL UNIQUE,
  profile_id UUID NOT NULL REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  clauses_version TEXT NOT NULL,
  accepted_clause_ids JSONB NOT NULL,
  final_question_answer TEXT NULL,
  liked_irfan BOOLEAN NULL,
  acceptance_confirmed BOOLEAN NOT NULL,
  original_accepted_at TIMESTAMPTZ NOT NULL,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chamber_agreement_history_answer_check CHECK (
    final_question_answer IS NULL OR
    final_question_answer IN ('yes', 'no', 'unsure', 'prefer_not_to_answer')
  )
);

CREATE INDEX IF NOT EXISTS idx_chamber_agreement_history_profile_id
  ON chamber_agreement_history (profile_id, archived_at DESC);

-- Enforce append-only immutability on chamber_agreement_history (no UPDATE or DELETE allowed)
CREATE OR REPLACE FUNCTION chamber_prevent_agreement_history_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'chamber_agreement_history is append-only and cannot be modified or deleted.';
END;
$$;

DROP TRIGGER IF EXISTS trg_chamber_agreement_history_immutable ON chamber_agreement_history;

CREATE TRIGGER trg_chamber_agreement_history_immutable
  BEFORE UPDATE OR DELETE ON chamber_agreement_history
  FOR EACH ROW
  EXECUTE FUNCTION chamber_prevent_agreement_history_mutation();

-- Ensure chamber_agreements allows historical legacy rows (including NULL / 'no' / 'unsure' / 'prefer_not_to_answer')
-- while enforcing strict consistency between final_question_answer and legacy liked_irfan.
ALTER TABLE chamber_agreements
  DROP CONSTRAINT IF EXISTS chamber_agreements_final_question_answer_check;

ALTER TABLE chamber_agreements
  ADD CONSTRAINT chamber_agreements_final_question_answer_check
  CHECK (
    final_question_answer IS NULL OR
    final_question_answer IN ('yes', 'no', 'unsure', 'prefer_not_to_answer')
  );

ALTER TABLE chamber_agreements
  DROP CONSTRAINT IF EXISTS chamber_agreements_question_consistency_check;

ALTER TABLE chamber_agreements
  ADD CONSTRAINT chamber_agreements_question_consistency_check
  CHECK (
    (final_question_answer = 'yes' AND liked_irfan IS TRUE) OR
    (final_question_answer = 'no' AND liked_irfan IS FALSE) OR
    (final_question_answer = 'unsure' AND liked_irfan IS FALSE) OR
    (final_question_answer = 'prefer_not_to_answer' AND liked_irfan IS NULL) OR
    (final_question_answer IS NULL AND liked_irfan IS NULL)
  );

-- Validated NULL-safe v2 policy constraint (NO NOT VALID bypass):
-- Only final_question_answer = 'yes' (never NULL, 'no', 'unsure', or 'prefer_not_to_answer')
-- paired with liked_irfan IS TRUE and acceptance_confirmed IS TRUE may exist under codex-v2-required-yes.
ALTER TABLE chamber_agreements
  DROP CONSTRAINT IF EXISTS chamber_agreements_v2_required_yes_check;

ALTER TABLE chamber_agreements
  ADD CONSTRAINT chamber_agreements_v2_required_yes_check
  CHECK (
    clauses_version <> 'codex-v2-required-yes'
    OR (
      final_question_answer IS NOT DISTINCT FROM 'yes'
      AND liked_irfan IS TRUE
      AND acceptance_confirmed IS TRUE
    )
  );
