-- Wing IV — The Irfan Trials (Complete 100-Question Examination Bank)
-- Additive migration preserving all existing tables, constraints, triggers, and visitor data.
-- Confidential scoring fields (raw_score, awarded_mark, evaluator_notes) stay strictly server-internal
-- and are NEVER returned in per-question or intermediate API responses.

CREATE TABLE IF NOT EXISTS chamber_irfan_exam_drafts (
  profile_id UUID NOT NULL REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  chapter_number SMALLINT NOT NULL CHECK (chapter_number BETWEEN 1 AND 5),
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (profile_id, chapter_number)
);

CREATE TABLE IF NOT EXISTS chamber_irfan_exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  wing_id SMALLINT NOT NULL DEFAULT 4 CHECK (wing_id = 4),
  chapter_number SMALLINT NOT NULL CHECK (chapter_number BETWEEN 1 AND 5),
  attempt_number INTEGER NOT NULL CHECK (attempt_number >= 1),
  status TEXT NOT NULL CHECK (status IN ('pending_evaluation', 'evaluated', 'evaluation_failed')),
  total_questions SMALLINT NOT NULL DEFAULT 20 CHECK (total_questions = 20),
  raw_score NUMERIC(5,2) NULL CHECK (raw_score IS NULL OR (raw_score >= 0 AND raw_score <= 20)),
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  evaluation_model TEXT NULL,
  evaluation_error TEXT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  evaluated_at TIMESTAMPTZ NULL,
  UNIQUE (profile_id, chapter_number, attempt_number)
);

CREATE INDEX IF NOT EXISTS idx_chamber_irfan_exam_attempts_profile_chapter
  ON chamber_irfan_exam_attempts (profile_id, chapter_number, submitted_at DESC);

CREATE TABLE IF NOT EXISTS chamber_irfan_exam_answers (
  id BIGSERIAL PRIMARY KEY,
  attempt_id UUID NOT NULL REFERENCES chamber_irfan_exam_attempts(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  chapter_number SMALLINT NOT NULL CHECK (chapter_number BETWEEN 1 AND 5),
  question_id SMALLINT NOT NULL CHECK (question_id BETWEEN 1 AND 100),
  answer_text TEXT NOT NULL,
  awarded_mark NUMERIC(3,2) NULL CHECK (awarded_mark IS NULL OR awarded_mark IN (0, 0.5, 1)),
  evaluator_status TEXT NOT NULL DEFAULT 'pending' CHECK (evaluator_status IN ('pending', 'scored', 'failed')),
  evaluator_notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (attempt_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_chamber_irfan_exam_answers_attempt
  ON chamber_irfan_exam_answers (attempt_id, question_id);
