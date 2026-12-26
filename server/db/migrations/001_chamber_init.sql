-- Secret Chamber PostgreSQL Schema (7 + 5 + 5 + 5 + 7 = 29 Main Levels)
-- Strict separation of gameplay unlock status vs. owner content-readiness.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS chamber_schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chamber_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_key TEXT NOT NULL UNIQUE,
  recovery_code_hash TEXT NOT NULL,
  entered_threshold_at TIMESTAMPTZ NULL,
  convergence_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  convergence_solved_at TIMESTAMPTZ NULL,
  final_chamber_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  final_chamber_completed_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chamber_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  clauses_version TEXT NOT NULL,
  accepted_clause_ids JSONB NOT NULL,
  liked_irfan BOOLEAN NOT NULL CHECK (liked_irfan = TRUE),
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id)
);

CREATE TABLE IF NOT EXISTS chamber_wing_states (
  id BIGSERIAL PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  wing_id SMALLINT NOT NULL CHECK (wing_id BETWEEN 1 AND 5),
  total_levels SMALLINT NOT NULL CHECK (
    (wing_id = 1 AND total_levels = 7) OR
    (wing_id = 2 AND total_levels = 5) OR
    (wing_id = 3 AND total_levels = 5) OR
    (wing_id = 4 AND total_levels = 5) OR
    (wing_id = 5 AND total_levels = 7)
  ),
  unlock_status TEXT NOT NULL CHECK (unlock_status IN ('locked', 'available', 'in_progress', 'completed')),
  seal_earned BOOLEAN NOT NULL DEFAULT FALSE,
  seal_earned_at TIMESTAMPTZ NULL,
  cinematic_seen BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, wing_id)
);

CREATE TABLE IF NOT EXISTS chamber_level_states (
  id BIGSERIAL PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  wing_id SMALLINT NOT NULL CHECK (wing_id BETWEEN 1 AND 5),
  level_number SMALLINT NOT NULL CHECK (
    (wing_id = 1 AND level_number BETWEEN 1 AND 7) OR
    (wing_id = 2 AND level_number BETWEEN 1 AND 5) OR
    (wing_id = 3 AND level_number BETWEEN 1 AND 5) OR
    (wing_id = 4 AND level_number BETWEEN 1 AND 5) OR
    (wing_id = 5 AND level_number BETWEEN 1 AND 7)
  ),
  unlock_status TEXT NOT NULL CHECK (unlock_status IN ('locked', 'available', 'in_progress', 'completed')),
  attempts_count INTEGER NOT NULL DEFAULT 0 CHECK (attempts_count >= 0),
  cooldown_until TIMESTAMPTZ NULL,
  solved_at TIMESTAMPTZ NULL,
  draft_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  discovered_evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, wing_id, level_number)
);

CREATE TABLE IF NOT EXISTS chamber_witness_archives (
  id BIGSERIAL PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  witness_id TEXT NOT NULL CHECK (witness_id IN ('snigdha', 'eva', 'oggy', 'sheersh')),
  inspected BOOLEAN NOT NULL DEFAULT FALSE,
  inspected_at TIMESTAMPTZ NULL,
  cross_reference_notes JSONB NOT NULL DEFAULT '{}'::jsonb,
  reconstruction_stage SMALLINT NOT NULL DEFAULT 0 CHECK (reconstruction_stage >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, witness_id)
);

CREATE TABLE IF NOT EXISTS chamber_secret_keys (
  key_id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('main_level', 'convergence', 'final_chamber')),
  wing_id SMALLINT NULL CHECK (wing_id IS NULL OR wing_id BETWEEN 1 AND 5),
  level_number SMALLINT NULL CHECK (level_number IS NULL OR level_number BETWEEN 1 AND 7),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  prompt_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  answer_salt TEXT NOT NULL,
  answer_hash TEXT NOT NULL,
  validation_mode TEXT NOT NULL CHECK (validation_mode IN ('exact_normalized', 'multi_field', 'set_match', 'server_validator')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chamber_attempt_logs (
  id BIGSERIAL PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  target_scope TEXT NOT NULL,
  wing_id SMALLINT NULL,
  level_number SMALLINT NULL,
  succeeded BOOLEAN NOT NULL,
  cooldown_applied_seconds INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chamber_attempt_logs_profile_created
  ON chamber_attempt_logs (profile_id, created_at DESC);

CREATE TABLE IF NOT EXISTS chamber_companion_state (
  profile_id UUID PRIMARY KEY REFERENCES chamber_profiles(id) ON DELETE CASCADE,
  zara_trust_level INTEGER NOT NULL DEFAULT 1,
  ash_trust_level INTEGER NOT NULL DEFAULT 1,
  hints_used JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_dialogue_cue TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
