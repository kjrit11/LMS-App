-- CareIntelligence University Phase 1
-- Databricks SQL DDL for Delta-backed metadata and transactional state

CREATE SCHEMA IF NOT EXISTS careintelligence_university;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_roles (
  role_id STRING NOT NULL,
  role_name STRING NOT NULL,
  description STRING,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_users (
  user_id STRING NOT NULL,
  email STRING NOT NULL,
  full_name STRING NOT NULL,
  department STRING,
  role_name STRING NOT NULL,
  manager_id STRING,
  status STRING,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_courses (
  course_id STRING NOT NULL,
  course_code STRING NOT NULL,
  title STRING NOT NULL,
  description STRING,
  category STRING,
  level STRING,
  estimated_minutes INT,
  status STRING,
  owner_user_id STRING,
  version STRING,
  published_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_course_modules (
  module_id STRING NOT NULL,
  course_id STRING NOT NULL,
  module_order INT NOT NULL,
  title STRING NOT NULL,
  description STRING,
  content_type STRING,
  asset_id STRING,
  estimated_minutes INT,
  required_flag BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_assets (
  asset_id STRING NOT NULL,
  asset_name STRING NOT NULL,
  asset_type STRING,
  uc_volume_path STRING NOT NULL,
  mime_type STRING,
  transcript_path STRING,
  tags_json STRING,
  product_area STRING,
  market_segment STRING,
  confidentiality_level STRING,
  uploaded_by STRING,
  uploaded_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_learning_paths (
  path_id STRING NOT NULL,
  title STRING NOT NULL,
  description STRING,
  audience STRING,
  status STRING,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_learning_path_courses (
  path_course_id STRING NOT NULL,
  path_id STRING NOT NULL,
  course_id STRING NOT NULL,
  sequence_number INT NOT NULL,
  required_flag BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_assignments (
  assignment_id STRING NOT NULL,
  user_id STRING NOT NULL,
  course_id STRING,
  path_id STRING,
  assigned_by STRING,
  assigned_at TIMESTAMP,
  due_date DATE,
  assignment_type STRING,
  priority STRING,
  status STRING,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_module_progress (
  progress_id STRING NOT NULL,
  user_id STRING NOT NULL,
  course_id STRING NOT NULL,
  module_id STRING NOT NULL,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  percent_complete INT,
  last_position_seconds INT,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_course_completions (
  completion_id STRING NOT NULL,
  user_id STRING NOT NULL,
  course_id STRING NOT NULL,
  completion_status STRING,
  score DOUBLE,
  completed_at TIMESTAMP,
  certificate_id STRING,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_quizzes (
  quiz_id STRING NOT NULL,
  course_id STRING NOT NULL,
  title STRING NOT NULL,
  passing_score DOUBLE,
  max_attempts INT,
  randomize_flag BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_quiz_questions (
  question_id STRING NOT NULL,
  quiz_id STRING NOT NULL,
  question_type STRING,
  prompt STRING,
  answer_options_json STRING,
  correct_answer_json STRING,
  explanation STRING,
  difficulty STRING,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_quiz_attempts (
  attempt_id STRING NOT NULL,
  quiz_id STRING NOT NULL,
  user_id STRING NOT NULL,
  started_at TIMESTAMP,
  submitted_at TIMESTAMP,
  score DOUBLE,
  passed_flag BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_quiz_responses (
  response_id STRING NOT NULL,
  attempt_id STRING NOT NULL,
  question_id STRING NOT NULL,
  response_json STRING,
  correct_flag BOOLEAN,
  created_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_feedback (
  feedback_id STRING NOT NULL,
  user_id STRING NOT NULL,
  course_id STRING NOT NULL,
  rating INT,
  comments STRING,
  created_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_audit_log (
  audit_id STRING NOT NULL,
  actor_user_id STRING NOT NULL,
  action_type STRING,
  object_type STRING,
  object_id STRING,
  action_timestamp TIMESTAMP,
  details_json STRING
)
USING DELTA;

-- Helper tables for catalog filters and course-level asset linkage.

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_course_audiences (
  audience_id STRING NOT NULL,
  course_id STRING NOT NULL,
  role_name STRING NOT NULL,
  function_name STRING,
  product_area STRING,
  market STRING,
  required_flag BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

CREATE TABLE IF NOT EXISTS careintelligence_university.lms_course_assets (
  course_asset_id STRING NOT NULL,
  course_id STRING NOT NULL,
  asset_id STRING NOT NULL,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
USING DELTA;

-- Recommended Databricks performance operations for Phase 1 scale.
OPTIMIZE careintelligence_university.lms_courses;
OPTIMIZE careintelligence_university.lms_course_modules ZORDER BY (course_id);
OPTIMIZE careintelligence_university.lms_assignments ZORDER BY (user_id, course_id, path_id);
OPTIMIZE careintelligence_university.lms_module_progress ZORDER BY (user_id, course_id, module_id);
OPTIMIZE careintelligence_university.lms_course_completions ZORDER BY (user_id, course_id);
OPTIMIZE careintelligence_university.lms_quiz_attempts ZORDER BY (quiz_id, user_id);
