export type AppRole = 'learner' | 'manager' | 'admin';
export type CourseStatus = 'draft' | 'published' | 'archived';
export type AssignmentStatus = 'assigned' | 'in_progress' | 'completed';
export type AssignmentType = 'course' | 'learning_path';
export type CompletionStatus = 'not_started' | 'in_progress' | 'completed' | 'passed' | 'failed';
export type ContentType = 'document' | 'video' | 'article' | 'interactive';
export type AssetType = 'pdf' | 'video' | 'deck' | 'link' | 'doc';
export type QuizQuestionType = 'multiple_choice';
export type LearningPriority = 'low' | 'medium' | 'high';

export interface LmsUser {
  user_id: string;
  email: string;
  full_name: string;
  department: string;
  role_name: AppRole;
  manager_id: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface LmsRole {
  role_id: string;
  role_name: AppRole;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface LmsCourse {
  course_id: string;
  course_code: string;
  title: string;
  description: string;
  category: string;
  level: string;
  estimated_minutes: number;
  status: CourseStatus;
  owner_user_id: string;
  version: string;
  published_at: string | null;
  updated_at: string;
}

export interface LmsCourseModule {
  module_id: string;
  course_id: string;
  module_order: number;
  title: string;
  description: string;
  content_type: ContentType;
  asset_id: string | null;
  estimated_minutes: number;
  required_flag: boolean;
  created_at: string;
  updated_at: string;
}

export interface LmsAsset {
  asset_id: string;
  asset_name: string;
  asset_type: AssetType;
  uc_volume_path: string;
  mime_type: string;
  transcript_path: string | null;
  tags_json: string;
  product_area: string;
  market_segment: string;
  confidentiality_level: string;
  uploaded_by: string;
  uploaded_at: string;
  updated_at: string;
}

export interface LmsLearningPath {
  path_id: string;
  title: string;
  description: string;
  audience: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface LmsLearningPathCourse {
  path_course_id: string;
  path_id: string;
  course_id: string;
  sequence_number: number;
  required_flag: boolean;
  created_at: string;
  updated_at: string;
}

export interface LmsAssignment {
  assignment_id: string;
  user_id: string;
  course_id: string | null;
  path_id: string | null;
  assigned_by: string;
  assigned_at: string;
  due_date: string | null;
  assignment_type: AssignmentType;
  priority: LearningPriority;
  status: AssignmentStatus;
  updated_at: string;
}

export interface LmsModuleProgress {
  progress_id: string;
  user_id: string;
  course_id: string;
  module_id: string;
  started_at: string | null;
  completed_at: string | null;
  percent_complete: number;
  last_position_seconds: number;
  updated_at: string;
}

export interface LmsCourseCompletion {
  completion_id: string;
  user_id: string;
  course_id: string;
  completion_status: CompletionStatus;
  score: number | null;
  completed_at: string | null;
  certificate_id: string | null;
  updated_at: string;
}

export interface LmsQuiz {
  quiz_id: string;
  course_id: string;
  title: string;
  passing_score: number;
  max_attempts: number;
  randomize_flag: boolean;
  created_at: string;
  updated_at: string;
}

export interface LmsQuizQuestion {
  question_id: string;
  quiz_id: string;
  question_type: QuizQuestionType;
  prompt: string;
  answer_options_json: string;
  correct_answer_json: string;
  explanation: string;
  difficulty: string;
  created_at: string;
  updated_at: string;
}

export interface LmsQuizAttempt {
  attempt_id: string;
  quiz_id: string;
  user_id: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  passed_flag: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface LmsQuizResponse {
  response_id: string;
  attempt_id: string;
  question_id: string;
  response_json: string;
  correct_flag: boolean;
  created_at: string;
}

export interface LmsFeedback {
  feedback_id: string;
  user_id: string;
  course_id: string;
  rating: number;
  comments: string;
  created_at: string;
}

export interface LmsAuditLog {
  audit_id: string;
  actor_user_id: string;
  action_type: string;
  object_type: string;
  object_id: string;
  action_timestamp: string;
  details_json: string;
}

export interface LmsCourseAudience {
  audience_id: string;
  course_id: string;
  role_name: AppRole;
  function_name: string;
  product_area: string;
  market: string;
  required_flag: boolean;
  created_at: string;
  updated_at: string;
}

export interface LmsCourseAssetLink {
  course_asset_id: string;
  course_id: string;
  asset_id: string;
  created_at: string;
  updated_at: string;
}

export interface LmsDatabase {
  lms_users: LmsUser[];
  lms_roles: LmsRole[];
  lms_courses: LmsCourse[];
  lms_course_modules: LmsCourseModule[];
  lms_assets: LmsAsset[];
  lms_learning_paths: LmsLearningPath[];
  lms_learning_path_courses: LmsLearningPathCourse[];
  lms_assignments: LmsAssignment[];
  lms_module_progress: LmsModuleProgress[];
  lms_course_completions: LmsCourseCompletion[];
  lms_quizzes: LmsQuiz[];
  lms_quiz_questions: LmsQuizQuestion[];
  lms_quiz_attempts: LmsQuizAttempt[];
  lms_quiz_responses: LmsQuizResponse[];
  lms_feedback: LmsFeedback[];
  lms_audit_log: LmsAuditLog[];
  lms_course_audiences: LmsCourseAudience[];
  lms_course_assets: LmsCourseAssetLink[];
}

export interface CourseProgressSummary {
  percentComplete: number;
  completedModules: number;
  totalModules: number;
  completionStatus: CompletionStatus;
  score: number | null;
  completedAt: string | null;
}

export interface LearningPathProgressSummary {
  percentComplete: number;
  completedCourses: number;
  totalCourses: number;
}
