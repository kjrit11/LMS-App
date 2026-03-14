# Step 9. Databricks App Deployment Notes

## Target deployment shape
- Host the built React app as a Databricks App
- Use Unity Catalog Volumes for asset storage
- Use Delta tables in Unity Catalog for metadata, assignments, progress, and quiz state
- Use Databricks-backed API handlers or notebooks/jobs behind thin HTTP endpoints for CRUD operations

## Recommended setup
1. Create catalog and schema
   - `careintelligence_university`
2. Create UC Volume for LMS assets
   - example: `/Volumes/enablement/lms/courseware/`
3. Apply DDL from [schema.sql](/Users/kevin.ritter/Desktop/Health%20Plan%20Demo/Health-Plan-Demo/health-plan-demo/docs/careintelligence-university/schema.sql)
4. Run seed bootstrap from [src/lms/seed.ts](/Users/kevin.ritter/Desktop/Health%20Plan%20Demo/Health-Plan-Demo/health-plan-demo/src/lms/seed.ts) or a derived notebook
5. Replace local storage repository functions in `src/lms/store.ts` with API calls
6. Route asset links and transcript retrieval through signed volume-aware endpoints if direct browser reads are not allowed

## Front-end deployment
- build command:
  - `npm run build`
- output:
  - Vite `dist/`
- environment variables to introduce in production:
  - `VITE_LMS_API_BASE_URL`
  - `VITE_LMS_DEFAULT_USER`
  - `VITE_LMS_ASSET_BASE_URL`

## Suggested backend implementation choices
- simplest:
  - Databricks SQL Warehouse + thin API layer for CRUD
- slightly richer:
  - Databricks Apps + serverless compute with Python or Node handlers
- avoid in Phase 1:
  - external LMS platforms
  - heavyweight workflow engines
  - certification services
  - deep IAM branching

## Step 10. Assumptions, Risks, And Simplifications

### Assumptions
- simple role awareness is enough for Phase 1
- Delta tables are acceptable for transactional state at MVP scale
- assets can be represented by UC Volume metadata now, with direct upload mechanics deferred to backend implementation
- passing the quiz is sufficient for certification-readiness tracking in the MVP

### Risks
- local storage persistence is only for the runnable front-end MVP and is not multi-user safe
- direct file upload to UC Volumes is not implemented in-browser in this iteration
- learner recommendations are rules-based, not personalized by usage signals
- course prerequisites are derived presentation logic, not a dedicated persisted graph yet

### Simplifications
- only multiple choice quiz questions
- only one audience record per course in the current front-end implementation
- no advanced manager reporting UI in Phase 1
- no certificate rendering service
- no SCORM/xAPI or traditional LMS interoperability layer
