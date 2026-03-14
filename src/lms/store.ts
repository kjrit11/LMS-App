import { seedDatabase } from './seed';
import type {
  CourseProgressSummary,
  LmsAsset,
  LmsAssignment,
  LmsCourse,
  LmsCourseAssetLink,
  LmsCourseAudience,
  LmsCourseCompletion,
  LmsCourseModule,
  LmsDatabase,
  LmsLearningPath,
  LmsLearningPathCourse,
  LmsModuleProgress,
  LmsQuizAttempt,
  LmsQuizResponse,
  LearningPathProgressSummary,
} from './types';

const STORAGE_KEY = 'careintelligence-university.v1';

const now = () => new Date().toISOString();

function browserStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage;
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function loadDatabase(): LmsDatabase {
  const storage = browserStorage();
  if (!storage) return seedDatabase();
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = seedDatabase();
    storage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    return JSON.parse(raw) as LmsDatabase;
  } catch {
    const seeded = seedDatabase();
    storage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

export function saveDatabase(db: LmsDatabase): void {
  const storage = browserStorage();
  if (!storage) return;
  storage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDatabase(): LmsDatabase {
  const next = seedDatabase();
  saveDatabase(next);
  return next;
}

function withDatabase<T>(mutator: (db: LmsDatabase) => T): T {
  const db = deepClone(loadDatabase());
  const result = mutator(db);
  saveDatabase(db);
  return result;
}

function createId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function upsertById<T, K extends keyof T>(list: T[], key: K, item: T): T[] {
  const index = list.findIndex((entry) => entry[key] === item[key]);
  if (index >= 0) {
    const next = [...list];
    next[index] = item;
    return next;
  }
  return [...list, item];
}

function logAction(db: LmsDatabase, actorUserId: string, actionType: string, objectType: string, objectId: string, details: Record<string, unknown>) {
  db.lms_audit_log.push({
    audit_id: createId('audit'),
    actor_user_id: actorUserId,
    action_type: actionType,
    object_type: objectType,
    object_id: objectId,
    action_timestamp: now(),
    details_json: JSON.stringify(details),
  });
}

export function listUsers() {
  return loadDatabase().lms_users;
}

export function listCourses() {
  return loadDatabase().lms_courses;
}

export function listAssets() {
  return loadDatabase().lms_assets;
}

export function listAssignments() {
  return loadDatabase().lms_assignments;
}

export function listPaths() {
  return loadDatabase().lms_learning_paths;
}

export function getCourse(courseId: string) {
  return loadDatabase().lms_courses.find((course) => course.course_id === courseId) ?? null;
}

export function getCourseModules(courseId: string) {
  return loadDatabase().lms_course_modules
    .filter((module) => module.course_id === courseId)
    .sort((a, b) => a.module_order - b.module_order);
}

export function getCourseAssets(courseId: string) {
  const db = loadDatabase();
  const links = db.lms_course_assets.filter((link) => link.course_id === courseId);
  return links
    .map((link) => db.lms_assets.find((asset) => asset.asset_id === link.asset_id))
    .filter((asset): asset is LmsAsset => Boolean(asset));
}

export function getModule(moduleId: string) {
  return loadDatabase().lms_course_modules.find((module) => module.module_id === moduleId) ?? null;
}

export function getAsset(assetId: string | null) {
  if (!assetId) return null;
  return loadDatabase().lms_assets.find((asset) => asset.asset_id === assetId) ?? null;
}

export function getQuizForCourse(courseId: string) {
  return loadDatabase().lms_quizzes.find((quiz) => quiz.course_id === courseId) ?? null;
}

export function getQuizQuestions(quizId: string) {
  return loadDatabase().lms_quiz_questions.filter((question) => question.quiz_id === quizId);
}

export function getQuizAttempts(quizId: string, userId: string) {
  return loadDatabase().lms_quiz_attempts
    .filter((attempt) => attempt.quiz_id === quizId && attempt.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getAssignmentsForUser(userId: string) {
  return loadDatabase().lms_assignments.filter((assignment) => assignment.user_id === userId);
}

export function getAssignedPathsForUser(userId: string) {
  const db = loadDatabase();
  const pathIds = db.lms_assignments
    .filter((assignment) => assignment.user_id === userId && assignment.path_id)
    .map((assignment) => assignment.path_id as string);
  return db.lms_learning_paths.filter((path) => pathIds.includes(path.path_id));
}

export function getLearningPathCourses(pathId: string) {
  const db = loadDatabase();
  return db.lms_learning_path_courses
    .filter((entry) => entry.path_id === pathId)
    .sort((a, b) => a.sequence_number - b.sequence_number)
    .map((entry) => ({
      ...entry,
      course: db.lms_courses.find((course) => course.course_id === entry.course_id) ?? null,
    }));
}

export function getCourseAudience(courseId: string): LmsCourseAudience | null {
  return loadDatabase().lms_course_audiences.find((audience) => audience.course_id === courseId) ?? null;
}

export function getModuleProgress(userId: string, courseId: string, moduleId: string): LmsModuleProgress | null {
  return loadDatabase().lms_module_progress.find((progress) =>
    progress.user_id === userId && progress.course_id === courseId && progress.module_id === moduleId
  ) ?? null;
}

export function getCourseCompletion(userId: string, courseId: string): LmsCourseCompletion | null {
  return loadDatabase().lms_course_completions.find((completion) =>
    completion.user_id === userId && completion.course_id === courseId
  ) ?? null;
}

export function getCourseProgressSummary(userId: string, courseId: string): CourseProgressSummary {
  const db = loadDatabase();
  const modules = db.lms_course_modules.filter((module) => module.course_id === courseId);
  const progress = db.lms_module_progress.filter((entry) => entry.user_id === userId && entry.course_id === courseId);
  const completedModules = progress.filter((entry) => entry.completed_at).length;
  const totalModules = modules.length;
  const percentComplete = totalModules === 0 ? 0 : Math.round(progress.reduce((sum, item) => sum + item.percent_complete, 0) / totalModules);
  const completion = getCourseCompletion(userId, courseId);
  return {
    percentComplete: Math.min(100, percentComplete),
    completedModules,
    totalModules,
    completionStatus: completion?.completion_status ?? (percentComplete === 0 ? 'not_started' : 'in_progress'),
    score: completion?.score ?? null,
    completedAt: completion?.completed_at ?? null,
  };
}

export function getLearningPathProgress(userId: string, pathId: string): LearningPathProgressSummary {
  const entries = getLearningPathCourses(pathId);
  const totalCourses = entries.length;
  const completedCourses = entries.filter((entry) => {
    if (!entry.course) return false;
    return getCourseProgressSummary(userId, entry.course.course_id).completionStatus === 'completed';
  }).length;
  return {
    percentComplete: totalCourses === 0 ? 0 : Math.round((completedCourses / totalCourses) * 100),
    completedCourses,
    totalCourses,
  };
}

export function upsertCourse(actorUserId: string, courseInput: Partial<LmsCourse> & Pick<LmsCourse, 'title' | 'description' | 'category' | 'level' | 'estimated_minutes' | 'owner_user_id'>, audienceInput: Omit<LmsCourseAudience, 'audience_id' | 'course_id' | 'created_at' | 'updated_at'>) {
  return withDatabase((db) => {
    const courseId = courseInput.course_id ?? createId('course');
    const course: LmsCourse = {
      course_id: courseId,
      course_code: courseInput.course_code ?? `CIU-${db.lms_courses.length + 100}`,
      title: courseInput.title,
      description: courseInput.description,
      category: courseInput.category,
      level: courseInput.level,
      estimated_minutes: courseInput.estimated_minutes,
      status: courseInput.status ?? 'draft',
      owner_user_id: courseInput.owner_user_id,
      version: courseInput.version ?? '1.0',
      published_at: courseInput.status === 'published' ? (courseInput.published_at ?? now()) : null,
      updated_at: now(),
    };
    db.lms_courses = upsertById(db.lms_courses, 'course_id', course);
    const existingAudience = db.lms_course_audiences.find((entry) => entry.course_id === courseId);
    const audience: LmsCourseAudience = {
      audience_id: existingAudience?.audience_id ?? createId('audience'),
      course_id: courseId,
      role_name: audienceInput.role_name,
      function_name: audienceInput.function_name,
      product_area: audienceInput.product_area,
      market: audienceInput.market,
      required_flag: audienceInput.required_flag,
      created_at: existingAudience?.created_at ?? now(),
      updated_at: now(),
    };
    db.lms_course_audiences = upsertById(db.lms_course_audiences, 'audience_id', audience);
    logAction(db, actorUserId, courseInput.course_id ? 'update' : 'create', 'course', courseId, { title: course.title });
    return course;
  });
}

export function setCoursePublishStatus(actorUserId: string, courseId: string, status: 'published' | 'draft') {
  return withDatabase((db) => {
    const course = db.lms_courses.find((entry) => entry.course_id === courseId);
    if (!course) throw new Error('Course not found');
    course.status = status;
    course.published_at = status === 'published' ? now() : null;
    course.updated_at = now();
    logAction(db, actorUserId, status === 'published' ? 'publish' : 'unpublish', 'course', courseId, { status });
    return course;
  });
}

export function upsertModule(actorUserId: string, moduleInput: Partial<LmsCourseModule> & Pick<LmsCourseModule, 'course_id' | 'title' | 'description' | 'content_type' | 'estimated_minutes' | 'required_flag'>) {
  return withDatabase((db) => {
    const sameCourse = db.lms_course_modules.filter((module) => module.course_id === moduleInput.course_id);
    const moduleId = moduleInput.module_id ?? createId('module');
    const module: LmsCourseModule = {
      module_id: moduleId,
      course_id: moduleInput.course_id,
      module_order: moduleInput.module_order ?? sameCourse.length + 1,
      title: moduleInput.title,
      description: moduleInput.description,
      content_type: moduleInput.content_type,
      asset_id: moduleInput.asset_id ?? null,
      estimated_minutes: moduleInput.estimated_minutes,
      required_flag: moduleInput.required_flag,
      created_at: moduleInput.created_at ?? now(),
      updated_at: now(),
    };
    db.lms_course_modules = upsertById(db.lms_course_modules, 'module_id', module);
    logAction(db, actorUserId, moduleInput.module_id ? 'update' : 'create', 'module', moduleId, { course_id: module.course_id });
    return module;
  });
}

export function reorderModules(actorUserId: string, courseId: string, orderedModuleIds: string[]) {
  return withDatabase((db) => {
    orderedModuleIds.forEach((moduleId, index) => {
      const module = db.lms_course_modules.find((entry) => entry.module_id === moduleId && entry.course_id === courseId);
      if (module) {
        module.module_order = index + 1;
        module.updated_at = now();
      }
    });
    logAction(db, actorUserId, 'reorder', 'module', courseId, { orderedModuleIds });
  });
}

export function upsertAsset(actorUserId: string, assetInput: Partial<LmsAsset> & Pick<LmsAsset, 'asset_name' | 'asset_type' | 'uc_volume_path' | 'mime_type' | 'product_area' | 'market_segment' | 'confidentiality_level' | 'uploaded_by'>) {
  return withDatabase((db) => {
    const assetId = assetInput.asset_id ?? createId('asset');
    const asset: LmsAsset = {
      asset_id: assetId,
      asset_name: assetInput.asset_name,
      asset_type: assetInput.asset_type,
      uc_volume_path: assetInput.uc_volume_path,
      mime_type: assetInput.mime_type,
      transcript_path: assetInput.transcript_path ?? null,
      tags_json: assetInput.tags_json ?? JSON.stringify([]),
      product_area: assetInput.product_area,
      market_segment: assetInput.market_segment,
      confidentiality_level: assetInput.confidentiality_level,
      uploaded_by: assetInput.uploaded_by,
      uploaded_at: assetInput.uploaded_at ?? now(),
      updated_at: now(),
    };
    db.lms_assets = upsertById(db.lms_assets, 'asset_id', asset);
    logAction(db, actorUserId, assetInput.asset_id ? 'update' : 'create', 'asset', assetId, { asset_name: asset.asset_name });
    return asset;
  });
}

export function linkAssetToCourse(actorUserId: string, courseId: string, assetId: string) {
  return withDatabase((db) => {
    const exists = db.lms_course_assets.find((link) => link.course_id === courseId && link.asset_id === assetId);
    if (!exists) {
      db.lms_course_assets.push({
        course_asset_id: createId('course-asset'),
        course_id: courseId,
        asset_id: assetId,
        created_at: now(),
        updated_at: now(),
      });
    }
    logAction(db, actorUserId, 'link', 'course_asset', courseId, { assetId });
  });
}

export function upsertLearningPath(actorUserId: string, pathInput: Partial<LmsLearningPath> & Pick<LmsLearningPath, 'title' | 'description' | 'audience' | 'status'>, courseEntries: Array<{ course_id: string; sequence_number: number; required_flag: boolean }>) {
  return withDatabase((db) => {
    const pathId = pathInput.path_id ?? createId('path');
    const path: LmsLearningPath = {
      path_id: pathId,
      title: pathInput.title,
      description: pathInput.description,
      audience: pathInput.audience,
      status: pathInput.status,
      created_at: pathInput.created_at ?? now(),
      updated_at: now(),
    };
    db.lms_learning_paths = upsertById(db.lms_learning_paths, 'path_id', path);
    db.lms_learning_path_courses = db.lms_learning_path_courses.filter((entry) => entry.path_id !== pathId);
    courseEntries.forEach((entry) => {
      db.lms_learning_path_courses.push({
        path_course_id: createId('path-course'),
        path_id: pathId,
        course_id: entry.course_id,
        sequence_number: entry.sequence_number,
        required_flag: entry.required_flag,
        created_at: now(),
        updated_at: now(),
      });
    });
    logAction(db, actorUserId, pathInput.path_id ? 'update' : 'create', 'learning_path', pathId, { title: path.title });
    return path;
  });
}

export function upsertAssignment(actorUserId: string, assignmentInput: Partial<LmsAssignment> & Pick<LmsAssignment, 'user_id' | 'assigned_by' | 'assignment_type' | 'priority' | 'status'>) {
  return withDatabase((db) => {
    const assignmentId = assignmentInput.assignment_id ?? createId('assignment');
    const assignment: LmsAssignment = {
      assignment_id: assignmentId,
      user_id: assignmentInput.user_id,
      course_id: assignmentInput.course_id ?? null,
      path_id: assignmentInput.path_id ?? null,
      assigned_by: assignmentInput.assigned_by,
      assigned_at: assignmentInput.assigned_at ?? now(),
      due_date: assignmentInput.due_date ?? null,
      assignment_type: assignmentInput.assignment_type,
      priority: assignmentInput.priority,
      status: assignmentInput.status,
      updated_at: now(),
    };
    db.lms_assignments = upsertById(db.lms_assignments, 'assignment_id', assignment);
    logAction(db, actorUserId, assignmentInput.assignment_id ? 'update' : 'create', 'assignment', assignmentId, { user_id: assignment.user_id });
    return assignment;
  });
}

function upsertCourseCompletionState(db: LmsDatabase, userId: string, courseId: string, status: LmsCourseCompletion['completion_status'], score: number | null = null) {
  const existing = db.lms_course_completions.find((completion) => completion.user_id === userId && completion.course_id === courseId);
  const next: LmsCourseCompletion = {
    completion_id: existing?.completion_id ?? createId('completion'),
    user_id: userId,
    course_id: courseId,
    completion_status: status,
    score,
    completed_at: status === 'completed' ? now() : existing?.completed_at ?? null,
    certificate_id: status === 'completed' ? existing?.certificate_id ?? createId('CERT') : existing?.certificate_id ?? null,
    updated_at: now(),
  };
  db.lms_course_completions = upsertById(db.lms_course_completions, 'completion_id', next);
}

function refreshAssignmentStatus(db: LmsDatabase, userId: string, courseId: string) {
  const summary = computeCourseProgressSummary(db, userId, courseId);
  db.lms_assignments.forEach((assignment) => {
    if (assignment.user_id !== userId || assignment.course_id !== courseId) return;
    assignment.status = summary.completionStatus === 'completed' ? 'completed' : summary.percentComplete > 0 ? 'in_progress' : 'assigned';
    assignment.updated_at = now();
  });
}

function computeCourseProgressSummary(db: LmsDatabase, userId: string, courseId: string): CourseProgressSummary {
  const modules = db.lms_course_modules.filter((module) => module.course_id === courseId);
  const progress = db.lms_module_progress.filter((entry) => entry.user_id === userId && entry.course_id === courseId);
  const completedModules = progress.filter((entry) => entry.completed_at).length;
  const totalModules = modules.length;
  const percentComplete = totalModules === 0 ? 0 : Math.round(progress.reduce((sum, item) => sum + item.percent_complete, 0) / totalModules);
  const completion = db.lms_course_completions.find((entry) => entry.user_id === userId && entry.course_id === courseId);
  return {
    percentComplete: Math.min(percentComplete, 100),
    completedModules,
    totalModules,
    completionStatus: completion?.completion_status ?? (percentComplete === 0 ? 'not_started' : 'in_progress'),
    score: completion?.score ?? null,
    completedAt: completion?.completed_at ?? null,
  };
}

export function updateModuleProgress(actorUserId: string, userId: string, courseId: string, moduleId: string, updates: Partial<Pick<LmsModuleProgress, 'started_at' | 'completed_at' | 'percent_complete' | 'last_position_seconds'>>) {
  return withDatabase((db) => {
    const existing = db.lms_module_progress.find((entry) => entry.user_id === userId && entry.course_id === courseId && entry.module_id === moduleId);
    const next: LmsModuleProgress = {
      progress_id: existing?.progress_id ?? createId('progress'),
      user_id: userId,
      course_id: courseId,
      module_id: moduleId,
      started_at: updates.started_at ?? existing?.started_at ?? now(),
      completed_at: updates.completed_at ?? existing?.completed_at ?? null,
      percent_complete: updates.percent_complete ?? existing?.percent_complete ?? 0,
      last_position_seconds: updates.last_position_seconds ?? existing?.last_position_seconds ?? 0,
      updated_at: now(),
    };
    db.lms_module_progress = existing
      ? db.lms_module_progress.map((entry) => (entry.progress_id === existing.progress_id ? next : entry))
      : [...db.lms_module_progress, next];

    const modules = db.lms_course_modules.filter((module) => module.course_id === courseId);
    const courseSummary = computeCourseProgressSummary(db, userId, courseId);
    if (courseSummary.percentComplete > 0 && courseSummary.percentComplete < 100) {
      upsertCourseCompletionState(db, userId, courseId, 'in_progress');
    }
    if (modules.length > 0 && modules.every((module) => {
      const progress = db.lms_module_progress.find((entry) => entry.user_id === userId && entry.module_id === module.module_id);
      return Boolean(progress?.completed_at);
    })) {
      upsertCourseCompletionState(db, userId, courseId, 'completed');
    }
    refreshAssignmentStatus(db, userId, courseId);
    logAction(db, actorUserId, 'update_progress', 'module_progress', moduleId, updates as Record<string, unknown>);
    return next;
  });
}

export function submitQuizAttempt(actorUserId: string, quizId: string, userId: string, answers: Record<string, string>) {
  return withDatabase((db) => {
    const quiz = db.lms_quizzes.find((entry) => entry.quiz_id === quizId);
    if (!quiz) throw new Error('Quiz not found');
    const questions = db.lms_quiz_questions.filter((entry) => entry.quiz_id === quizId);
    const previousAttempts = db.lms_quiz_attempts.filter((attempt) => attempt.quiz_id === quizId && attempt.user_id === userId);
    if (previousAttempts.length >= quiz.max_attempts) throw new Error('Maximum attempts reached');

    const attemptId = createId('attempt');
    let correctCount = 0;
    const responses: LmsQuizResponse[] = questions.map((question) => {
      const expected = JSON.parse(question.correct_answer_json) as string[];
      const response = answers[question.question_id] ?? '';
      const correct = expected.includes(response);
      if (correct) correctCount += 1;
      return {
        response_id: createId('response'),
        attempt_id: attemptId,
        question_id: question.question_id,
        response_json: JSON.stringify([response]),
        correct_flag: correct,
        created_at: now(),
      };
    });

    const score = questions.length === 0 ? 0 : Math.round((correctCount / questions.length) * 100);
    const passed = score >= quiz.passing_score;
    const attempt: LmsQuizAttempt = {
      attempt_id: attemptId,
      quiz_id: quizId,
      user_id: userId,
      started_at: now(),
      submitted_at: now(),
      score,
      passed_flag: passed,
      created_at: now(),
      updated_at: now(),
    };

    db.lms_quiz_attempts.push(attempt);
    db.lms_quiz_responses.push(...responses);
    if (passed) {
      upsertCourseCompletionState(db, userId, quiz.course_id, 'completed', score);
      refreshAssignmentStatus(db, userId, quiz.course_id);
    }
    logAction(db, actorUserId, 'submit', 'quiz_attempt', attemptId, { quizId, score, passed });
    return { attempt, responses };
  });
}

export function getDashboardCounts() {
  const db = loadDatabase();
  return {
    courses: db.lms_courses.length,
    assets: db.lms_assets.length,
    assignments: db.lms_assignments.length,
    completions: db.lms_course_completions.filter((completion) => completion.completion_status === 'completed').length,
  };
}

export function getRecommendedCourses(userId: string) {
  const db = loadDatabase();
  const user = db.lms_users.find((entry) => entry.user_id === userId);
  if (!user) return [];
  return db.lms_courses.filter((course) => {
    const audience = db.lms_course_audiences.find((entry) => entry.course_id === course.course_id);
    return audience && (audience.function_name === user.department || audience.role_name === user.role_name);
  }).slice(0, 4);
}

export function getMyLearningOverview(userId: string) {
  const db = loadDatabase();
  const assignments = db.lms_assignments.filter((assignment) => assignment.user_id === userId);
  const assignedCourses = assignments
    .filter((assignment) => assignment.course_id)
    .map((assignment) => db.lms_courses.find((course) => course.course_id === assignment.course_id))
    .filter((course): course is LmsCourse => Boolean(course));
  const inProgress = db.lms_courses.filter((course) => getCourseProgressSummary(userId, course.course_id).percentComplete > 0 && getCourseProgressSummary(userId, course.course_id).completionStatus !== 'completed');
  const completed = db.lms_course_completions
    .filter((completion) => completion.user_id === userId && completion.completion_status === 'completed')
    .map((completion) => db.lms_courses.find((course) => course.course_id === completion.course_id))
    .filter((course): course is LmsCourse => Boolean(course));
  const required = db.lms_courses.filter((course) => db.lms_course_audiences.some((audience) => audience.course_id === course.course_id && audience.required_flag));
  return {
    assignedCourses,
    inProgress,
    completed,
    required,
    recommended: getRecommendedCourses(userId),
  };
}
