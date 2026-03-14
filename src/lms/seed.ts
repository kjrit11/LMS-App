import type {
  AppRole,
  ContentType,
  LmsAsset,
  LmsAssignment,
  LmsCourse,
  LmsCourseAssetLink,
  LmsCourseAudience,
  LmsCourseCompletion,
  LmsCourseModule,
  LmsDatabase,
  LmsFeedback,
  LmsLearningPath,
  LmsLearningPathCourse,
  LmsModuleProgress,
  LmsQuiz,
  LmsQuizAttempt,
  LmsQuizQuestion,
  LmsQuizResponse,
  LmsRole,
  LmsUser,
} from './types';

const timestamp = '2026-03-13T09:00:00.000Z';

const makeId = (prefix: string, index: number) => `${prefix}-${String(index).padStart(3, '0')}`;

const roles: LmsRole[] = [
  { role_id: 'role-learner', role_name: 'learner', description: 'Standard learner experience', created_at: timestamp, updated_at: timestamp },
  { role_id: 'role-manager', role_name: 'manager', description: 'Manager visibility for enablement progress', created_at: timestamp, updated_at: timestamp },
  { role_id: 'role-admin', role_name: 'admin', description: 'Admin access for LMS operations', created_at: timestamp, updated_at: timestamp },
];

const users: LmsUser[] = [
  { user_id: 'user-001', email: 'mia.chen@careintelligence.com', full_name: 'Mia Chen', department: 'Sales', role_name: 'learner', manager_id: 'user-003', status: 'active', created_at: timestamp, updated_at: timestamp },
  { user_id: 'user-002', email: 'omar.patel@careintelligence.com', full_name: 'Omar Patel', department: 'Services', role_name: 'learner', manager_id: 'user-003', status: 'active', created_at: timestamp, updated_at: timestamp },
  { user_id: 'user-003', email: 'rachel.nguyen@careintelligence.com', full_name: 'Rachel Nguyen', department: 'Enablement', role_name: 'manager', manager_id: 'user-004', status: 'active', created_at: timestamp, updated_at: timestamp },
  { user_id: 'user-004', email: 'david.morris@careintelligence.com', full_name: 'David Morris', department: 'Operations', role_name: 'admin', manager_id: null, status: 'active', created_at: timestamp, updated_at: timestamp },
  { user_id: 'user-005', email: 'ella.ross@careintelligence.com', full_name: 'Ella Ross', department: 'Product', role_name: 'learner', manager_id: 'user-004', status: 'active', created_at: timestamp, updated_at: timestamp },
];

interface CourseSeed {
  code: string;
  title: string;
  description: string;
  category: string;
  level: string;
  estimated: number;
  owner: string;
  functionName: string;
  productArea: string;
  market: string;
  role: AppRole;
  required: boolean;
}

const courseSeeds: CourseSeed[] = [
  { code: 'CIU-101', title: 'Healthcare Interoperability 101', description: 'Core terminology, exchange models, and the operational realities of health data interoperability.', category: 'Industry Knowledge', level: 'Foundational', estimated: 55, owner: 'user-005', functionName: 'Sales', productArea: 'Platform', market: 'Enterprise', role: 'learner', required: true },
  { code: 'CIU-102', title: 'FHIR Basics', description: 'Understand resources, profiles, bundles, and common implementation patterns used in healthcare integrations.', category: 'Industry Knowledge', level: 'Foundational', estimated: 50, owner: 'user-005', functionName: 'Services', productArea: 'Ingest Layer', market: 'Provider', role: 'learner', required: true },
  { code: 'CIU-103', title: 'Value-Based Care Fundamentals', description: 'Review incentives, contracts, and data needs that shape modern value-based programs.', category: 'Industry Knowledge', level: 'Foundational', estimated: 45, owner: 'user-004', functionName: 'Executive', productArea: 'Platform', market: 'Payer', role: 'manager', required: true },
  { code: 'CIU-104', title: 'TEFCA Basics', description: 'A practical overview of TEFCA exchange, governance, and why it matters to CareIntelligence deployments.', category: 'Industry Knowledge', level: 'Intermediate', estimated: 35, owner: 'user-005', functionName: 'Services', productArea: 'Platform', market: 'Provider', role: 'learner', required: false },
  { code: 'CIU-201', title: 'CareIntelligence Platform Overview', description: 'Position the end-to-end platform, core personas, workflows, and measurable value.', category: 'Product Knowledge', level: 'Foundational', estimated: 40, owner: 'user-004', functionName: 'Sales', productArea: 'Platform', market: 'Enterprise', role: 'learner', required: true },
  { code: 'CIU-202', title: 'Ingest Layer Overview', description: 'Walk through source onboarding, file ingestion, APIs, and monitoring responsibilities.', category: 'Product Knowledge', level: 'Intermediate', estimated: 30, owner: 'user-005', functionName: 'Services', productArea: 'Ingest Layer', market: 'Provider', role: 'learner', required: true },
  { code: 'CIU-203', title: 'Transformation Layer Overview', description: 'Understand normalization, enrichment, quality rules, and downstream handoffs.', category: 'Product Knowledge', level: 'Intermediate', estimated: 35, owner: 'user-005', functionName: 'Services', productArea: 'Transformation Layer', market: 'Provider', role: 'learner', required: true },
  { code: 'CIU-204', title: 'Activation Layer Overview', description: 'See how insights are operationalized across outreach, analytics, and customer workflows.', category: 'Product Knowledge', level: 'Intermediate', estimated: 32, owner: 'user-005', functionName: 'Sales', productArea: 'Activation Layer', market: 'Payer', role: 'learner', required: false },
  { code: 'CIU-205', title: 'Point of Care Overview', description: 'Explain clinician-facing workflows, embedded insights, and action capture at the point of care.', category: 'Product Knowledge', level: 'Intermediate', estimated: 28, owner: 'user-005', functionName: 'Product', productArea: 'Point of Care', market: 'Provider', role: 'learner', required: false },
  { code: 'CIU-206', title: 'AI Foundry Overview', description: 'Introduce AI Foundry concepts, governance expectations, and safe customer-facing positioning.', category: 'Product Knowledge', level: 'Intermediate', estimated: 42, owner: 'user-004', functionName: 'Executive', productArea: 'AI Foundry', market: 'Enterprise', role: 'manager', required: false },
  { code: 'CIU-301', title: 'Sales Demo Certification', description: 'Prepare sellers to deliver a crisp, role-aware story with product confidence and objection handling.', category: 'Role-Based Training', level: 'Advanced', estimated: 75, owner: 'user-003', functionName: 'Sales', productArea: 'Platform', market: 'Enterprise', role: 'learner', required: true },
  { code: 'CIU-302', title: 'Services Implementation Bootcamp', description: 'Establish repeatable services readiness across discovery, configuration, deployment, and handoff.', category: 'Role-Based Training', level: 'Advanced', estimated: 90, owner: 'user-003', functionName: 'Services', productArea: 'Transformation Layer', market: 'Provider', role: 'learner', required: true },
];

const contentTypes: ContentType[] = ['article', 'document', 'video', 'interactive'];

const courses: LmsCourse[] = courseSeeds.map((course, index) => ({
  course_id: makeId('course', index + 1),
  course_code: course.code,
  title: course.title,
  description: course.description,
  category: course.category,
  level: course.level,
  estimated_minutes: course.estimated,
  status: 'published',
  owner_user_id: course.owner,
  version: '1.0',
  published_at: timestamp,
  updated_at: timestamp,
}));

const assets: LmsAsset[] = courseSeeds.flatMap((course, index) => {
  const courseId = makeId('course', index + 1);
  return [
    {
      asset_id: makeId(`asset-${index + 1}`, 1),
      asset_name: `${course.title} Overview Deck`,
      asset_type: 'deck',
      uc_volume_path: `/Volumes/enablement/lms/courseware/${courseId}/overview-deck.pdf`,
      mime_type: 'application/pdf',
      transcript_path: `/Volumes/enablement/lms/transcripts/${courseId}/overview-deck.txt`,
      tags_json: JSON.stringify([course.productArea, course.market, course.functionName]),
      product_area: course.productArea,
      market_segment: course.market,
      confidentiality_level: 'internal',
      uploaded_by: course.owner,
      uploaded_at: timestamp,
      updated_at: timestamp,
    },
    {
      asset_id: makeId(`asset-${index + 1}`, 2),
      asset_name: `${course.title} Walkthrough Video`,
      asset_type: 'video',
      uc_volume_path: `/Volumes/enablement/lms/courseware/${courseId}/walkthrough.mp4`,
      mime_type: 'video/mp4',
      transcript_path: `/Volumes/enablement/lms/transcripts/${courseId}/walkthrough.txt`,
      tags_json: JSON.stringify([course.productArea, 'video']),
      product_area: course.productArea,
      market_segment: course.market,
      confidentiality_level: 'internal',
      uploaded_by: course.owner,
      uploaded_at: timestamp,
      updated_at: timestamp,
    },
  ];
});

const courseAssets: LmsCourseAssetLink[] = courses.flatMap((course, index) => [
  { course_asset_id: makeId(`course-asset-${index + 1}`, 1), course_id: course.course_id, asset_id: makeId(`asset-${index + 1}`, 1), created_at: timestamp, updated_at: timestamp },
  { course_asset_id: makeId(`course-asset-${index + 1}`, 2), course_id: course.course_id, asset_id: makeId(`asset-${index + 1}`, 2), created_at: timestamp, updated_at: timestamp },
]);

const modules: LmsCourseModule[] = courses.flatMap((course, index) => {
  const topics = [
    'Why it matters',
    'Core concepts',
    'Workflow walkthrough',
    'Operational application',
  ];
  return topics.map((topic, moduleIndex) => ({
    module_id: makeId(`module-${index + 1}`, moduleIndex + 1),
    course_id: course.course_id,
    module_order: moduleIndex + 1,
    title: `${topic}: ${course.title}`,
    description: `Module ${moduleIndex + 1} for ${course.title} covering practical internal enablement outcomes.`,
    content_type: contentTypes[moduleIndex % contentTypes.length],
    asset_id: makeId(`asset-${index + 1}`, moduleIndex % 2 === 0 ? 1 : 2),
    estimated_minutes: Math.max(8, Math.round(course.estimated_minutes / 4)),
    required_flag: moduleIndex < 3,
    created_at: timestamp,
    updated_at: timestamp,
  }));
});

const pathSeeds = [
  { id: 'path-001', title: 'New Hire Product Onboarding', description: 'Baseline onboarding for new CareIntelligence team members.', audience: 'All new hires' },
  { id: 'path-002', title: 'Sales Enablement Path', description: 'Storytelling, product positioning, and demo readiness for go-to-market teams.', audience: 'Sales and growth' },
  { id: 'path-003', title: 'Services Implementation Path', description: 'Implementation readiness for services consultants and solution architects.', audience: 'Services' },
  { id: 'path-004', title: 'Executive Overview Path', description: 'Condensed executive-friendly understanding of the platform and market context.', audience: 'Executives and leaders' },
];

const learningPaths: LmsLearningPath[] = pathSeeds.map((path) => ({
  path_id: path.id,
  title: path.title,
  description: path.description,
  audience: path.audience,
  status: 'active',
  created_at: timestamp,
  updated_at: timestamp,
}));

const learningPathCourses: LmsLearningPathCourse[] = [
  ['path-001', ['course-001', 'course-002', 'course-005', 'course-006']],
  ['path-002', ['course-001', 'course-005', 'course-008', 'course-011']],
  ['path-003', ['course-002', 'course-006', 'course-007', 'course-012']],
  ['path-004', ['course-003', 'course-005', 'course-010']],
].flatMap(([pathId, courseIds], pathIndex) =>
  (courseIds as string[]).map((courseId, sequenceIndex) => ({
    path_course_id: makeId(`path-course-${pathIndex + 1}`, sequenceIndex + 1),
    path_id: pathId as string,
    course_id: courseId,
    sequence_number: sequenceIndex + 1,
    required_flag: sequenceIndex < 3,
    created_at: timestamp,
    updated_at: timestamp,
  }))
);

const assignments: LmsAssignment[] = [
  { assignment_id: 'assign-001', user_id: 'user-001', course_id: 'course-001', path_id: null, assigned_by: 'user-003', assigned_at: timestamp, due_date: '2026-04-01', assignment_type: 'course', priority: 'high', status: 'in_progress', updated_at: timestamp },
  { assignment_id: 'assign-002', user_id: 'user-001', course_id: null, path_id: 'path-002', assigned_by: 'user-003', assigned_at: timestamp, due_date: '2026-04-15', assignment_type: 'learning_path', priority: 'high', status: 'assigned', updated_at: timestamp },
  { assignment_id: 'assign-003', user_id: 'user-002', course_id: 'course-012', path_id: null, assigned_by: 'user-003', assigned_at: timestamp, due_date: '2026-04-10', assignment_type: 'course', priority: 'high', status: 'in_progress', updated_at: timestamp },
  { assignment_id: 'assign-004', user_id: 'user-002', course_id: null, path_id: 'path-003', assigned_by: 'user-003', assigned_at: timestamp, due_date: '2026-04-18', assignment_type: 'learning_path', priority: 'high', status: 'assigned', updated_at: timestamp },
  { assignment_id: 'assign-005', user_id: 'user-003', course_id: null, path_id: 'path-004', assigned_by: 'user-004', assigned_at: timestamp, due_date: '2026-03-30', assignment_type: 'learning_path', priority: 'medium', status: 'assigned', updated_at: timestamp },
  { assignment_id: 'assign-006', user_id: 'user-005', course_id: 'course-010', path_id: null, assigned_by: 'user-004', assigned_at: timestamp, due_date: '2026-04-05', assignment_type: 'course', priority: 'medium', status: 'assigned', updated_at: timestamp },
];

const moduleProgress: LmsModuleProgress[] = [
  { progress_id: 'progress-001', user_id: 'user-001', course_id: 'course-001', module_id: 'module-1-001', started_at: '2026-03-11T09:00:00.000Z', completed_at: '2026-03-11T09:18:00.000Z', percent_complete: 100, last_position_seconds: 0, updated_at: timestamp },
  { progress_id: 'progress-002', user_id: 'user-001', course_id: 'course-001', module_id: 'module-1-002', started_at: '2026-03-11T09:25:00.000Z', completed_at: null, percent_complete: 60, last_position_seconds: 420, updated_at: timestamp },
  { progress_id: 'progress-003', user_id: 'user-002', course_id: 'course-012', module_id: 'module-12-001', started_at: '2026-03-12T13:00:00.000Z', completed_at: '2026-03-12T13:32:00.000Z', percent_complete: 100, last_position_seconds: 0, updated_at: timestamp },
  { progress_id: 'progress-004', user_id: 'user-003', course_id: 'course-003', module_id: 'module-3-001', started_at: '2026-03-10T08:00:00.000Z', completed_at: '2026-03-10T08:24:00.000Z', percent_complete: 100, last_position_seconds: 0, updated_at: timestamp },
];

const courseCompletions: LmsCourseCompletion[] = [
  { completion_id: 'completion-001', user_id: 'user-001', course_id: 'course-005', completion_status: 'completed', score: 92, completed_at: '2026-03-09T15:30:00.000Z', certificate_id: 'CERT-005-001', updated_at: timestamp },
  { completion_id: 'completion-002', user_id: 'user-003', course_id: 'course-003', completion_status: 'completed', score: 95, completed_at: '2026-03-10T09:15:00.000Z', certificate_id: 'CERT-003-001', updated_at: timestamp },
];

const quizzes: LmsQuiz[] = courses.map((course, index) => ({
  quiz_id: makeId('quiz', index + 1),
  course_id: course.course_id,
  title: `${course.title} Knowledge Check`,
  passing_score: 80,
  max_attempts: 3,
  randomize_flag: false,
  created_at: timestamp,
  updated_at: timestamp,
}));

const quizQuestions: LmsQuizQuestion[] = quizzes.flatMap((quiz, quizIndex) => {
  const prompts = [
    `Which statement best reflects the main goal of ${courses[quizIndex].title}?`,
    `Which internal stakeholder most often depends on the concepts in ${courses[quizIndex].title}?`,
    `What should a learner be able to do after completing ${courses[quizIndex].title}?`,
  ];
  return prompts.map((prompt, promptIndex) => ({
    question_id: makeId(`question-${quizIndex + 1}`, promptIndex + 1),
    quiz_id: quiz.quiz_id,
    question_type: 'multiple_choice',
    prompt,
    answer_options_json: JSON.stringify([
      'Explain and apply the core concept in realistic customer or internal workflows',
      'Memorize the module transcript word-for-word',
      'Skip prerequisite context and go directly to certification',
      'Treat the topic as useful only for admins',
    ]),
    correct_answer_json: JSON.stringify(['Explain and apply the core concept in realistic customer or internal workflows']),
    explanation: 'The MVP focuses on practical internal readiness, not rote memorization.',
    difficulty: promptIndex === 2 ? 'medium' : 'easy',
    created_at: timestamp,
    updated_at: timestamp,
  }));
});

const quizAttempts: LmsQuizAttempt[] = [
  { attempt_id: 'attempt-001', quiz_id: 'quiz-005', user_id: 'user-001', started_at: '2026-03-09T15:10:00.000Z', submitted_at: '2026-03-09T15:25:00.000Z', score: 92, passed_flag: true, created_at: '2026-03-09T15:10:00.000Z', updated_at: timestamp },
];

const quizResponses: LmsQuizResponse[] = [
  { response_id: 'response-001', attempt_id: 'attempt-001', question_id: 'question-5-001', response_json: JSON.stringify(['Explain and apply the core concept in realistic customer or internal workflows']), correct_flag: true, created_at: timestamp },
  { response_id: 'response-002', attempt_id: 'attempt-001', question_id: 'question-5-002', response_json: JSON.stringify(['Explain and apply the core concept in realistic customer or internal workflows']), correct_flag: true, created_at: timestamp },
  { response_id: 'response-003', attempt_id: 'attempt-001', question_id: 'question-5-003', response_json: JSON.stringify(['Memorize the module transcript word-for-word']), correct_flag: false, created_at: timestamp },
];

const feedback: LmsFeedback[] = [
  { feedback_id: 'feedback-001', user_id: 'user-001', course_id: 'course-005', rating: 5, comments: 'Great intro for new sellers.', created_at: timestamp },
  { feedback_id: 'feedback-002', user_id: 'user-002', course_id: 'course-012', rating: 4, comments: 'Would like a deeper implementation checklist next.', created_at: timestamp },
];

const courseAudiences: LmsCourseAudience[] = courseSeeds.map((course, index) => ({
  audience_id: makeId('audience', index + 1),
  course_id: makeId('course', index + 1),
  role_name: course.role,
  function_name: course.functionName,
  product_area: course.productArea,
  market: course.market,
  required_flag: course.required,
  created_at: timestamp,
  updated_at: timestamp,
}));

export const seedDatabase = (): LmsDatabase => ({
  lms_users: users,
  lms_roles: roles,
  lms_courses: courses,
  lms_course_modules: modules,
  lms_assets: assets,
  lms_learning_paths: learningPaths,
  lms_learning_path_courses: learningPathCourses,
  lms_assignments: assignments,
  lms_module_progress: moduleProgress,
  lms_course_completions: courseCompletions,
  lms_quizzes: quizzes,
  lms_quiz_questions: quizQuestions,
  lms_quiz_attempts: quizAttempts,
  lms_quiz_responses: quizResponses,
  lms_feedback: feedback,
  lms_audit_log: [],
  lms_course_audiences: courseAudiences,
  lms_course_assets: courseAssets,
});
