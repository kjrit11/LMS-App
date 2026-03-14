# CareIntelligence University Phase 1

## Step 1. Application Architecture And Folder Structure

### Front end runtime
- React + TypeScript single-page app
- Browser routing for learner and admin flows
- Local persistence in Phase 1 MVP via browser storage so the app is runnable today
- Databricks target pattern for production:
  - Databricks App hosts the React bundle
  - SQL Warehouse or serverless compute serves Delta-backed CRUD endpoints
  - Unity Catalog Volumes store asset files and transcript artifacts
  - Delta tables store all metadata, assignments, progress, quiz attempts, completions, and reporting state

### Proposed runtime layers
1. `UI shell`
   - left navigation
   - page layout
   - role-aware navigation rules
   - toast/success/error feedback
2. `Feature pages`
   - learner home
   - catalog
   - course detail
   - module view
   - learning paths
   - my learning
   - admin dashboard and CRUD pages
3. `Typed domain layer`
   - interfaces for all LMS tables
   - progress summary and learning path summary helpers
4. `Persistence/service layer`
   - current MVP: local storage backed repository
   - Databricks production target: SQL/REST endpoints mapped to Delta tables and UC Volumes
5. `Seed and reporting layer`
   - realistic starter data
   - counts and summaries for dashboard cards

### Implemented folder structure
```text
src/
  lms/
    LmsApp.tsx
    seed.ts
    store.ts
    styles.css
    types.ts
docs/
  careintelligence-university/
    architecture.md
    deployment-notes.md
    schema.sql
    seed-reference.md
```

## Step 3. Front-End Page Structure And Reusable Components

### Routes
- `/`
- `/catalog`
- `/catalog/:courseId`
- `/courses/:courseId/modules/:moduleId`
- `/learning-paths`
- `/my-learning`
- `/admin/dashboard`
- `/admin/courses`
- `/admin/modules`
- `/admin/assets`
- `/admin/paths`
- `/admin/assignments`

### Reusable components implemented in `src/lms/LmsApp.tsx`
- `HeroCard`
- `MetricCard`
- `SectionBlock`
- `ProgressWidget`
- `InfoMetric`
- `CourseCard`
- `CourseRowList`
- `EmptyState`
- `InputField`
- `TextAreaField`
- `SelectField`
- `NumberField`
- `ToggleField`
- `AdminPageLayout`

### Page responsibilities
- `HomePage`
  - assigned courses
  - in-progress courses
  - required courses
  - recently completed courses
  - recommended content
- `CatalogPage`
  - search
  - role/function/product/market filters
  - required vs optional filter
  - learner status filter
- `CourseDetailPage`
  - metadata
  - module list
  - assets
  - prerequisites
  - completion criteria
  - quiz section
  - progress summary
- `ModulePage`
  - asset metadata
  - content placeholder
  - transcript placeholder
  - start/progress/complete controls
- `LearningPathsPage`
  - assigned paths
  - sequence
  - required vs optional
  - path progress
- `MyLearningPage`
  - assignment table
- `Admin*Page`
  - dashboard
  - courses
  - modules
  - assets
  - learning paths
  - assignments

## Step 4. Service / API Layer Design

### Current MVP repository API
Implemented in `src/lms/store.ts`.

### Primary selectors
- `listUsers()`
- `listCourses()`
- `listAssets()`
- `listAssignments()`
- `listPaths()`
- `getCourse(courseId)`
- `getCourseModules(courseId)`
- `getCourseAssets(courseId)`
- `getQuizForCourse(courseId)`
- `getQuizQuestions(quizId)`
- `getQuizAttempts(quizId, userId)`
- `getAssignmentsForUser(userId)`
- `getAssignedPathsForUser(userId)`
- `getLearningPathCourses(pathId)`
- `getCourseProgressSummary(userId, courseId)`
- `getLearningPathProgress(userId, pathId)`
- `getMyLearningOverview(userId)`
- `getDashboardCounts()`

### Primary mutations
- `upsertCourse(actorUserId, courseInput, audienceInput)`
- `setCoursePublishStatus(actorUserId, courseId, status)`
- `upsertModule(actorUserId, moduleInput)`
- `reorderModules(actorUserId, courseId, orderedModuleIds)`
- `upsertAsset(actorUserId, assetInput)`
- `linkAssetToCourse(actorUserId, courseId, assetId)`
- `upsertLearningPath(actorUserId, pathInput, courseEntries)`
- `upsertAssignment(actorUserId, assignmentInput)`
- `updateModuleProgress(actorUserId, userId, courseId, moduleId, updates)`
- `submitQuizAttempt(actorUserId, quizId, userId, answers)`
- `resetDatabase()`

### Databricks production endpoint mapping
- `GET /api/lms/users`
- `GET /api/lms/courses`
- `GET /api/lms/courses/:courseId`
- `POST /api/lms/courses`
- `PATCH /api/lms/courses/:courseId`
- `POST /api/lms/courses/:courseId/publish`
- `GET /api/lms/courses/:courseId/modules`
- `POST /api/lms/modules`
- `POST /api/lms/modules/reorder`
- `GET /api/lms/assets`
- `POST /api/lms/assets`
- `POST /api/lms/assets/link-course`
- `GET /api/lms/learning-paths`
- `POST /api/lms/learning-paths`
- `GET /api/lms/assignments`
- `POST /api/lms/assignments`
- `POST /api/lms/progress/module`
- `POST /api/lms/quizzes/:quizId/attempts`
- `GET /api/lms/reports/home?user_id=...`

### Databricks implementation note
- Each endpoint should translate into parameterized SQL or Databricks SDK calls.
- Asset upload flow should write files to UC Volumes and insert metadata into `lms_assets`.
- Progress and quiz APIs should be idempotent enough to survive browser refreshes and retries.

## Step 5. Admin Workflows

### Admin dashboard
- Read aggregate counts from `getDashboardCounts()`
- Reset demo data through `resetDatabase()` for sandbox demonstrations

### Course management
1. Enter title, description, category, level, duration, owner, and audience metadata
2. Save through `upsertCourse`
3. Publish or unpublish through `setCoursePublishStatus`

### Module management
1. Pick a course
2. Create or edit module title, description, content type, duration, and linked asset
3. Reorder modules using up/down controls backed by `reorderModules`

### Asset management
1. Capture asset metadata, UC Volume path, transcript path, tags JSON, and course link
2. Save with `upsertAsset`
3. Link to course via `linkAssetToCourse`

### Learning path management
1. Create title, description, audience, status
2. Select included courses
3. Save ordered membership through `upsertLearningPath`

### Assignment management
1. Choose user
2. Choose course or learning path
3. Set due date, priority, and status
4. Save through `upsertAssignment`

## Step 6. Quiz Engine Logic

### Behavior
- multiple choice only in Phase 1
- max attempts enforced
- each attempt persisted
- each response persisted
- score computed as correct answers / total questions
- pass/fail based on `passing_score`
- passing attempt updates course completion

### Implementation flow
1. Load quiz by `course_id`
2. Load questions by `quiz_id`
3. Collect one answer per question
4. On submit:
   - validate all questions answered
   - reject when `attempt_count >= max_attempts`
   - create `lms_quiz_attempts` row
   - create `lms_quiz_responses` rows
   - calculate `score`
   - set `passed_flag`
   - if passed, update `lms_course_completions`

## Step 7. Progress Tracking Logic

### Module progress
- `started_at` set when learner starts or first saves progress
- `percent_complete` saved from range control
- `completed_at` set when learner marks module complete
- `last_position_seconds` derived from lesson duration and progress

### Course progress
- computed from average module percent complete for the course
- `in_progress` written once any module has progress
- `completed` written when all modules are complete

### Learning path progress
- based on count of completed courses in the path
- percent complete = completed courses / total courses

### Persistence guarantee in MVP
- all state is saved in local storage immediately on mutation
- refreshing the browser preserves assignments, progress, attempts, completions, and admin CRUD updates
