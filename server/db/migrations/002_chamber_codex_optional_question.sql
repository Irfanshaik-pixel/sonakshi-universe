-- Allow optional Final Question ("Do you like Irfan?") with one canonical stored representation
-- while maintaining non-conflicting backward compatibility with legacy liked_irfan column.

ALTER TABLE chamber_agreements
  DROP CONSTRAINT IF EXISTS chamber_agreements_liked_irfan_check;

ALTER TABLE chamber_agreements
  ALTER COLUMN liked_irfan DROP NOT NULL;

ALTER TABLE chamber_agreements
  ADD COLUMN IF NOT EXISTS final_question_answer TEXT NULL;

ALTER TABLE chamber_agreements
  ADD COLUMN IF NOT EXISTS acceptance_confirmed BOOLEAN NOT NULL DEFAULT TRUE;

UPDATE chamber_agreements
   SET final_question_answer = 'yes'
 WHERE final_question_answer IS NULL
   AND liked_irfan IS TRUE;

UPDATE chamber_agreements
   SET final_question_answer = 'unsure'
 WHERE final_question_answer IS NULL
   AND liked_irfan IS FALSE;

ALTER TABLE chamber_agreements
  DROP CONSTRAINT IF EXISTS chamber_agreements_final_question_answer_check;

ALTER TABLE chamber_agreements
  ADD CONSTRAINT chamber_agreements_final_question_answer_check
  CHECK (
    final_question_answer IS NULL OR
    final_question_answer IN ('yes', 'unsure', 'prefer_not_to_answer')
  );

ALTER TABLE chamber_agreements
  DROP CONSTRAINT IF EXISTS chamber_agreements_question_consistency_check;

ALTER TABLE chamber_agreements
  ADD CONSTRAINT chamber_agreements_question_consistency_check
  CHECK (
    (final_question_answer = 'yes' AND liked_irfan IS TRUE) OR
    (final_question_answer = 'unsure' AND liked_irfan IS FALSE) OR
    (final_question_answer = 'prefer_not_to_answer' AND liked_irfan IS NULL) OR
    (final_question_answer IS NULL AND liked_irfan IS NULL)
  );
