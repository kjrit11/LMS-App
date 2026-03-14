# Step 8. Seed Data Definitions

The runnable seed set is implemented in [src/lms/seed.ts](/Users/kevin.ritter/Desktop/Health%20Plan%20Demo/Health-Plan-Demo/health-plan-demo/src/lms/seed.ts).

## Included starter data
- `5` users
- `3` roles
- `12` courses
- `48` modules total with `4` modules per course
- `24` assets total with `2` assets per course
- `4` learning paths
- `6` starter assignments
- `12` quizzes
- `36` quiz questions
- starter progress, completions, attempts, responses, and feedback

## Starter courses
- Healthcare Interoperability 101
- FHIR Basics
- Value-Based Care Fundamentals
- TEFCA Basics
- CareIntelligence Platform Overview
- Ingest Layer Overview
- Transformation Layer Overview
- Activation Layer Overview
- Point of Care Overview
- AI Foundry Overview
- Sales Demo Certification
- Services Implementation Bootcamp

## Starter learning paths
- New Hire Product Onboarding
- Sales Enablement Path
- Services Implementation Path
- Executive Overview Path

## Seeding rules
- every course is published in the baseline seed
- every course gets a deck asset and a video asset
- every course gets a three-question quiz
- every course gets an audience record with role, function, product area, market, and required flag
- select users start with existing progress and completions so learner home pages are populated immediately

## Suggested Databricks seeding sequence
1. insert `lms_roles`
2. insert `lms_users`
3. insert `lms_courses`
4. insert `lms_course_audiences`
5. insert `lms_assets`
6. insert `lms_course_assets`
7. insert `lms_course_modules`
8. insert `lms_learning_paths`
9. insert `lms_learning_path_courses`
10. insert `lms_assignments`
11. insert `lms_quizzes`
12. insert `lms_quiz_questions`
13. insert `lms_module_progress`
14. insert `lms_course_completions`
15. insert `lms_quiz_attempts`
16. insert `lms_quiz_responses`
17. insert `lms_feedback`

## Practical simplification
For this MVP, `src/lms/seed.ts` is the canonical implementation-ready seed source. When moving to Databricks-backed persistence, convert those objects into a one-time notebook or SQL bootstrap job that writes to the Delta tables defined in [schema.sql](/Users/kevin.ritter/Desktop/Health%20Plan%20Demo/Health-Plan-Demo/health-plan-demo/docs/careintelligence-university/schema.sql).
