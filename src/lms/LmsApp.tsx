import { useEffect, useMemo, useState } from 'react';
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import {
  getAssignedPathsForUser,
  getAsset,
  getAssignmentsForUser,
  getCourse,
  getCourseAssets,
  getCourseAudience,
  getCourseModules,
  getCourseProgressSummary,
  getDashboardCounts,
  getLearningPathCourses,
  getLearningPathProgress,
  getModule,
  getModuleProgress,
  getMyLearningOverview,
  getQuizAttempts,
  getQuizForCourse,
  getQuizQuestions,
  linkAssetToCourse,
  listAssets,
  listAssignments,
  listCourses,
  listPaths,
  listUsers,
  reorderModules,
  resetDatabase,
  setCoursePublishStatus,
  submitQuizAttempt,
  updateModuleProgress,
  upsertAsset,
  upsertAssignment,
  upsertCourse,
  upsertLearningPath,
  upsertModule,
} from './store';
import type {
  AppRole,
  AssetType,
  ContentType,
  LmsAsset,
  LmsAssignment,
  LmsCourse,
  LmsCourseAudience,
  LmsCourseModule,
  LmsLearningPath,
  LearningPriority,
} from './types';

type ToastTone = 'success' | 'error';

interface ToastState {
  tone: ToastTone;
  message: string;
}

interface AppContextValue {
  currentUserId: string;
  currentRole: AppRole;
  refreshKey: number;
  notify: (message: string, tone?: ToastTone) => void;
  refresh: () => void;
}

const CURRENT_USER_STORAGE_KEY = 'careintelligence-university.current-user';
const SIDEBAR_STORAGE_KEY = 'careintelligence-university.sidebar-collapsed';

const navItems = [
  { to: '/', label: 'Home', icon: LayoutDashboard },
  { to: '/catalog', label: 'Catalog', icon: BookOpen },
  { to: '/learning-paths', label: 'Learning Paths', icon: FolderKanban },
  { to: '/my-learning', label: 'My Learning', icon: GraduationCap },
];

const adminNavItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/modules', label: 'Modules', icon: ClipboardCheck },
  { to: '/admin/assets', label: 'Assets', icon: Upload },
  { to: '/admin/paths', label: 'Learning Paths', icon: FolderKanban },
  { to: '/admin/assignments', label: 'Assignments', icon: Users },
];

function usePersistentState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}

function AppFrame() {
  const users = listUsers();
  const [currentUserId, setCurrentUserId] = usePersistentState(CURRENT_USER_STORAGE_KEY, users[0]?.user_id ?? 'user-001');
  const currentUser = users.find((user) => user.user_id === currentUserId) ?? users[0];
  const [sidebarCollapsed, setSidebarCollapsed] = usePersistentState(SIDEBAR_STORAGE_KEY, false);
  const [adminExpanded, setAdminExpanded] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);
  const location = useLocation();

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const contextValue = useMemo<AppContextValue>(() => ({
    currentUserId: currentUser.user_id,
    currentRole: currentUser.role_name,
    refreshKey,
    notify: (message, tone = 'success') => setToast({ message, tone }),
    refresh: () => setRefreshKey((value) => value + 1),
  }), [currentUser.role_name, currentUser.user_id, refreshKey]);

  return (
    <div className="ciu-app-shell">
      <aside className={`ciu-sidebar ${sidebarCollapsed ? 'is-collapsed' : ''}`}>
        <div className="ciu-brand">
          <div className="ciu-brand-mark">CIU</div>
          {!sidebarCollapsed && (
            <div>
              <div className="ciu-brand-title">CareIntelligence University</div>
              <div className="ciu-brand-subtitle">Internal enablement</div>
            </div>
          )}
        </div>

        <div className="ciu-user-switcher">
          {!sidebarCollapsed && <label htmlFor="ciu-user-select">Viewing as</label>}
          <select
            id="ciu-user-select"
            value={currentUser.user_id}
            onChange={(event) => setCurrentUserId(event.target.value)}
            aria-label="Current user"
          >
            {users.map((user) => (
              <option key={user.user_id} value={user.user_id}>
                {user.full_name} ({user.role_name})
              </option>
            ))}
          </select>
        </div>

        <nav className="ciu-nav">
          {navItems.map((item) => (
            <SidebarLink
              key={item.to}
              to={item.to}
              label={item.label}
              icon={item.icon}
              collapsed={sidebarCollapsed}
              active={location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to))}
            />
          ))}

          {currentUser.role_name === 'admin' && (
            <div className="ciu-admin-group">
              <button className="ciu-admin-toggle" onClick={() => setAdminExpanded((value) => !value)} type="button">
                <span className="ciu-admin-toggle-label">
                  <ShieldCheck size={16} />
                  {!sidebarCollapsed && 'Admin'}
                </span>
                {!sidebarCollapsed && <ChevronDown size={16} className={adminExpanded ? 'is-open' : ''} />}
              </button>
              {adminExpanded && adminNavItems.map((item) => (
                <SidebarLink
                  key={item.to}
                  to={item.to}
                  label={item.label}
                  icon={item.icon}
                  collapsed={sidebarCollapsed}
                  secondary
                  active={location.pathname.startsWith(item.to)}
                />
              ))}
            </div>
          )}
        </nav>

        <button className="ciu-collapse-toggle" onClick={() => setSidebarCollapsed((value) => !value)} type="button">
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!sidebarCollapsed && 'Collapse'}
        </button>
      </aside>

      <main className="ciu-main-shell">
        <header className="ciu-header">
          <div>
            <div className="ciu-eyebrow">Databricks App MVP</div>
            <h1>CareIntelligence University</h1>
            <p>Role-aware enablement for industry knowledge, product readiness, and certification support.</p>
          </div>
          <div className="ciu-header-user-card">
            <div className="ciu-avatar">{currentUser.full_name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
            <div>
              <div className="ciu-user-name">{currentUser.full_name}</div>
              <div className="ciu-user-meta">{currentUser.department} · {currentUser.role_name}</div>
            </div>
          </div>
        </header>

        <AppRoutes context={contextValue} />
      </main>

      {toast && <div className={`ciu-toast ${toast.tone}`}>{toast.message}</div>}
    </div>
  );
}

function SidebarLink({
  to,
  label,
  icon: Icon,
  collapsed,
  active,
  secondary = false,
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  collapsed: boolean;
  active: boolean;
  secondary?: boolean;
}) {
  return (
    <NavLink to={to} className={`ciu-nav-link ${active ? 'is-active' : ''} ${secondary ? 'is-secondary' : ''}`}>
      <Icon size={18} />
      {!collapsed && <span>{label}</span>}
    </NavLink>
  );
}

function AppRoutes({ context }: { context: AppContextValue }) {
  return (
    <Routes>
      <Route path="/" element={<HomePage context={context} />} />
      <Route path="/catalog" element={<CatalogPage context={context} />} />
      <Route path="/catalog/:courseId" element={<CourseDetailPage context={context} />} />
      <Route path="/courses/:courseId/modules/:moduleId" element={<ModulePage context={context} />} />
      <Route path="/learning-paths" element={<LearningPathsPage context={context} />} />
      <Route path="/my-learning" element={<MyLearningPage context={context} />} />
      <Route path="/admin/dashboard" element={context.currentRole === 'admin' ? <AdminDashboardPage context={context} /> : <Navigate to="/" replace />} />
      <Route path="/admin/courses" element={context.currentRole === 'admin' ? <AdminCoursesPage context={context} /> : <Navigate to="/" replace />} />
      <Route path="/admin/modules" element={context.currentRole === 'admin' ? <AdminModulesPage context={context} /> : <Navigate to="/" replace />} />
      <Route path="/admin/assets" element={context.currentRole === 'admin' ? <AdminAssetsPage context={context} /> : <Navigate to="/" replace />} />
      <Route path="/admin/paths" element={context.currentRole === 'admin' ? <AdminPathsPage context={context} /> : <Navigate to="/" replace />} />
      <Route path="/admin/assignments" element={context.currentRole === 'admin' ? <AdminAssignmentsPage context={context} /> : <Navigate to="/" replace />} />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function HomePage({ context }: { context: AppContextValue }) {
  const overview = useMemo(() => getMyLearningOverview(context.currentUserId), [context.currentUserId, context.refreshKey]);
  return (
    <PageSection>
      <HeroCard
        title="Personalized learning home"
        description="Keep momentum on assigned work, required onboarding, and role-based recommendations."
        action={<Link className="ciu-button primary" to="/catalog">Browse catalog</Link>}
      />

      <div className="ciu-grid ciu-grid-5">
        <MetricCard label="Assigned" value={String(overview.assignedCourses.length)} hint="Open course assignments" />
        <MetricCard label="In Progress" value={String(overview.inProgress.length)} hint="Courses with saved progress" />
        <MetricCard label="Required" value={String(overview.required.length)} hint="Role-based required content" />
        <MetricCard label="Completed" value={String(overview.completed.length)} hint="Recently finished courses" />
        <MetricCard label="Recommended" value={String(overview.recommended.length)} hint="Matched to your role" />
      </div>

      <SectionBlock title="Assigned Courses" description="Direct assignments with due dates and current status.">
        <CourseRowList courses={overview.assignedCourses} userId={context.currentUserId} emptyLabel="No direct course assignments yet." />
      </SectionBlock>

      <SectionBlock title="In Progress" description="Resume where you left off with saved progress.">
        <CourseRowList courses={overview.inProgress} userId={context.currentUserId} emptyLabel="Nothing is in progress right now." />
      </SectionBlock>

      <SectionBlock title="Required Courses" description="Required content based on role, department, and audience rules.">
        <CourseRowList courses={overview.required} userId={context.currentUserId} emptyLabel="No required courses are assigned to your profile." />
      </SectionBlock>

      <SectionBlock title="Recently Completed" description="Completions are persisted for reporting and certification readiness.">
        <CourseRowList courses={overview.completed} userId={context.currentUserId} emptyLabel="Complete a course to see it here." />
      </SectionBlock>

      <SectionBlock title="Recommended by Role" description="A simple role and function based recommendation panel for Phase 1.">
        <div className="ciu-card-grid">
          {overview.recommended.map((course) => (
            <CourseCard key={course.course_id} course={course} userId={context.currentUserId} />
          ))}
          {overview.recommended.length === 0 && <EmptyState label="No recommendations available yet." />}
        </div>
      </SectionBlock>
    </PageSection>
  );
}

function CatalogPage({ context }: { context: AppContextValue }) {
  const courses = useMemo(() => listCourses(), [context.refreshKey]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [functionFilter, setFunctionFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [marketFilter, setMarketFilter] = useState('all');
  const [requiredFilter, setRequiredFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const audienceRecords = useMemo(() => courses.map((course) => ({ courseId: course.course_id, audience: getCourseAudience(course.course_id) })), [courses, context.refreshKey]);
  const filterOptions = useMemo(() => ({
    roles: uniqueValues(audienceRecords.map((entry) => entry.audience?.role_name ?? '')),
    functions: uniqueValues(audienceRecords.map((entry) => entry.audience?.function_name ?? '')),
    products: uniqueValues(audienceRecords.map((entry) => entry.audience?.product_area ?? '')),
    markets: uniqueValues(audienceRecords.map((entry) => entry.audience?.market ?? '')),
  }), [audienceRecords]);

  const filteredCourses = useMemo(() => courses.filter((course) => {
    const audience = audienceRecords.find((entry) => entry.courseId === course.course_id)?.audience ?? null;
    const progress = getCourseProgressSummary(context.currentUserId, course.course_id);
    return matchesText([course.title, course.description, course.category, course.level], search)
      && matchesFilter(audience?.role_name ?? 'all', roleFilter)
      && matchesFilter(audience?.function_name ?? 'all', functionFilter)
      && matchesFilter(audience?.product_area ?? 'all', productFilter)
      && matchesFilter(audience?.market ?? 'all', marketFilter)
      && matchesRequired(audience?.required_flag ?? false, requiredFilter)
      && matchesStatus(progress.completionStatus, statusFilter);
  }), [audienceRecords, context.currentUserId, courses, functionFilter, marketFilter, productFilter, requiredFilter, roleFilter, search, statusFilter]);

  return (
    <PageSection>
      <HeroCard
        title="Course catalog"
        description="Search and filter across industry, product, onboarding, and role-based enablement content."
      />
      <div className="ciu-filter-bar">
        <input className="ciu-input" placeholder="Search title, category, description..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <select className="ciu-input" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
          <option value="all">All roles</option>
          {filterOptions.roles.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <select className="ciu-input" value={functionFilter} onChange={(event) => setFunctionFilter(event.target.value)}>
          <option value="all">All functions</option>
          {filterOptions.functions.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <select className="ciu-input" value={productFilter} onChange={(event) => setProductFilter(event.target.value)}>
          <option value="all">All product areas</option>
          {filterOptions.products.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <select className="ciu-input" value={marketFilter} onChange={(event) => setMarketFilter(event.target.value)}>
          <option value="all">All markets</option>
          {filterOptions.markets.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <select className="ciu-input" value={requiredFilter} onChange={(event) => setRequiredFilter(event.target.value)}>
          <option value="all">Required or optional</option>
          <option value="required">Required</option>
          <option value="optional">Optional</option>
        </select>
        <select className="ciu-input" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">All statuses</option>
          <option value="not_started">Not started</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="ciu-card-grid">
        {filteredCourses.map((course) => <CourseCard key={course.course_id} course={course} userId={context.currentUserId} />)}
        {filteredCourses.length === 0 && <EmptyState label="No catalog results match the current filters." />}
      </div>
    </PageSection>
  );
}

function CourseDetailPage({ context }: { context: AppContextValue }) {
  const params = useParams();
  const course = params.courseId ? getCourse(params.courseId) : null;
  const navigate = useNavigate();

  if (!course) {
    return <PageSection><EmptyState label="Course not found." /></PageSection>;
  }

  const modules = getCourseModules(course.course_id);
  const assets = getCourseAssets(course.course_id);
  const audience = getCourseAudience(course.course_id);
  const progress = getCourseProgressSummary(context.currentUserId, course.course_id);
  const quiz = getQuizForCourse(course.course_id);
  const quizAttempts = quiz ? getQuizAttempts(quiz.quiz_id, context.currentUserId) : [];

  return (
    <PageSection>
      <div className="ciu-breadcrumbs">
        <Link to="/catalog">Catalog</Link>
        <span>/</span>
        <span>{course.title}</span>
      </div>

      <div className="ciu-course-hero">
        <div>
          <div className="ciu-course-code">{course.course_code}</div>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <div className="ciu-pill-row">
            <span className="ciu-pill">{course.category}</span>
            <span className="ciu-pill">{course.level}</span>
            <span className="ciu-pill">{course.estimated_minutes} min</span>
            {audience && <span className="ciu-pill">{audience.product_area}</span>}
          </div>
        </div>
        <div className="ciu-side-summary">
          <ProgressWidget value={progress.percentComplete} label="Course progress" />
          <div className="ciu-side-summary-grid">
            <InfoMetric label="Owner" value={listUsers().find((user) => user.user_id === course.owner_user_id)?.full_name ?? 'Unassigned'} />
            <InfoMetric label="Completion" value={progress.completionStatus.replace('_', ' ')} />
            <InfoMetric label="Prerequisites" value={course.level === 'Advanced' ? 'Platform overview recommended' : 'None'} />
            <InfoMetric label="Criteria" value="Complete required modules and pass quiz" />
          </div>
          {modules[0] && <button className="ciu-button primary" onClick={() => navigate(`/courses/${course.course_id}/modules/${modules[0].module_id}`)} type="button">Start learning</button>}
        </div>
      </div>

      <div className="ciu-two-column">
        <SectionBlock title="Modules" description="Each module is individually viewable and progress-aware.">
          <div className="ciu-module-list">
            {modules.map((module) => {
              const moduleProgress = getModuleProgress(context.currentUserId, course.course_id, module.module_id);
              return (
                <button
                  key={module.module_id}
                  type="button"
                  className="ciu-module-row"
                  onClick={() => navigate(`/courses/${course.course_id}/modules/${module.module_id}`)}
                >
                  <div>
                    <div className="ciu-module-title">{module.module_order}. {module.title}</div>
                    <div className="ciu-muted">{module.description}</div>
                  </div>
                  <div className="ciu-module-meta">
                    <span>{module.content_type}</span>
                    <span>{module.estimated_minutes} min</span>
                    <span className={`ciu-status-badge ${moduleProgress?.completed_at ? 'completed' : moduleProgress ? 'progress' : ''}`}>
                      {moduleProgress?.completed_at ? 'Completed' : moduleProgress ? `${moduleProgress.percent_complete}%` : 'Not started'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </SectionBlock>

        <div className="ciu-right-rail-stack">
          <SectionBlock title="Attached Assets" description="Course-level references and asset metadata.">
            <div className="ciu-asset-list">
              {assets.map((asset) => (
                <div key={asset.asset_id} className="ciu-asset-row">
                  <div>
                    <div className="ciu-asset-title">{asset.asset_name}</div>
                    <div className="ciu-muted">{asset.asset_type} · {asset.product_area} · {asset.market_segment}</div>
                  </div>
                  <code>{asset.uc_volume_path}</code>
                </div>
              ))}
            </div>
          </SectionBlock>

          <SectionBlock title="Quiz" description="Multiple choice, pass/fail scoring, and attempt history.">
            {quiz ? (
              <div className="ciu-quiz-summary">
                <InfoMetric label="Passing score" value={`${quiz.passing_score}%`} />
                <InfoMetric label="Max attempts" value={String(quiz.max_attempts)} />
                <InfoMetric label="Attempts used" value={String(quizAttempts.length)} />
                <Link className="ciu-button secondary" to={`/catalog/${course.course_id}#quiz`}>Take quiz</Link>
              </div>
            ) : <EmptyState label="No quiz configured for this course." compact />}
          </SectionBlock>
        </div>
      </div>

      {quiz && <QuizPanel context={context} courseId={course.course_id} />}
    </PageSection>
  );
}

function ModulePage({ context }: { context: AppContextValue }) {
  const params = useParams();
  const course = params.courseId ? getCourse(params.courseId) : null;
  const module = params.moduleId ? getModule(params.moduleId) : null;
  const navigate = useNavigate();

  if (!course || !module) {
    return <PageSection><EmptyState label="Module not found." /></PageSection>;
  }

  const asset = getAsset(module.asset_id);
  const moduleProgress = getModuleProgress(context.currentUserId, course.course_id, module.module_id);
  const [sliderValue, setSliderValue] = useState(moduleProgress?.percent_complete ?? 0);

  const persistProgress = (percent: number, completed = false) => {
    updateModuleProgress(context.currentUserId, context.currentUserId, course.course_id, module.module_id, {
      started_at: moduleProgress?.started_at ?? new Date().toISOString(),
      percent_complete: percent,
      completed_at: completed ? new Date().toISOString() : null,
      last_position_seconds: Math.round((percent / 100) * module.estimated_minutes * 60),
    });
    context.refresh();
    context.notify(completed ? 'Module marked complete.' : 'Progress saved.');
  };

  return (
    <PageSection>
      <div className="ciu-breadcrumbs">
        <Link to="/catalog">Catalog</Link>
        <span>/</span>
        <Link to={`/catalog/${course.course_id}`}>{course.title}</Link>
        <span>/</span>
        <span>{module.title}</span>
      </div>

      <div className="ciu-module-view">
        <div className="ciu-content-panel">
          <h2>{module.title}</h2>
          <p>{module.description}</p>
          <div className="ciu-pill-row">
            <span className="ciu-pill">{module.content_type}</span>
            <span className="ciu-pill">{module.estimated_minutes} min</span>
            <span className="ciu-pill">{module.required_flag ? 'Required module' : 'Optional module'}</span>
          </div>

          <div className="ciu-render-panel">
            <div className="ciu-render-placeholder">
              <div className="ciu-render-title">Lesson content</div>
              <p>{asset ? `Primary asset: ${asset.asset_name}` : 'No attached asset for this module yet.'}</p>
              {asset && <code>{asset.uc_volume_path}</code>}
              <div className="ciu-video-placeholder">Video / document embed placeholder for Databricks App runtime</div>
            </div>
            <div className="ciu-transcript">
              <h3>Transcript</h3>
              <p>
                This Phase 1 MVP stores transcript metadata and renders a placeholder text region so the interface can support
                future Databricks-backed document or media serving patterns without changing the page layout.
              </p>
            </div>
          </div>
        </div>

        <div className="ciu-side-summary">
          <ProgressWidget value={moduleProgress?.percent_complete ?? 0} label="Module progress" />
          <div className="ciu-stack-actions">
            <button className="ciu-button secondary" onClick={() => persistProgress(Math.max(sliderValue, 5))} type="button">Start module</button>
            <label className="ciu-input-label">
              Progress update
              <input type="range" min="0" max="100" value={sliderValue} onChange={(event) => setSliderValue(Number(event.target.value))} />
            </label>
            <button className="ciu-button secondary" onClick={() => persistProgress(sliderValue)} type="button">Save progress</button>
            <button className="ciu-button primary" onClick={() => persistProgress(100, true)} type="button">Mark complete</button>
            <button className="ciu-button ghost" onClick={() => navigate(`/catalog/${course.course_id}`)} type="button">Back to course</button>
          </div>
        </div>
      </div>
    </PageSection>
  );
}

function LearningPathsPage({ context }: { context: AppContextValue }) {
  const paths = useMemo(() => getAssignedPathsForUser(context.currentUserId), [context.currentUserId, context.refreshKey]);
  return (
    <PageSection>
      <HeroCard title="Learning paths" description="Structured course sequences with required and optional steps." />
      <div className="ciu-path-grid">
        {paths.map((path) => {
          const entries = getLearningPathCourses(path.path_id);
          const progress = getLearningPathProgress(context.currentUserId, path.path_id);
          return (
            <div key={path.path_id} className="ciu-card ciu-path-card">
              <div className="ciu-card-header">
                <div>
                  <h3>{path.title}</h3>
                  <p>{path.description}</p>
                </div>
                <span className="ciu-pill">{path.audience}</span>
              </div>
              <ProgressWidget value={progress.percentComplete} label={`${progress.completedCourses} of ${progress.totalCourses} courses complete`} />
              <div className="ciu-path-course-list">
                {entries.map((entry) => (
                  <Link key={entry.path_course_id} className="ciu-path-course-row" to={`/catalog/${entry.course_id}`}>
                    <span>{entry.sequence_number}. {entry.course?.title ?? 'Unknown course'}</span>
                    <span>{entry.required_flag ? 'Required' : 'Optional'}</span>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
        {paths.length === 0 && <EmptyState label="No learning paths assigned." />}
      </div>
    </PageSection>
  );
}

function MyLearningPage({ context }: { context: AppContextValue }) {
  const assignments = useMemo(() => getAssignmentsForUser(context.currentUserId), [context.currentUserId, context.refreshKey]);
  return (
    <PageSection>
      <HeroCard title="My learning" description="See direct assignments, due dates, learning paths, and persisted completion state." />
      <SectionBlock title="Assignments" description="Course and learning path assignments with due dates and priority.">
        <table className="ciu-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Title</th>
              <th>Due date</th>
              <th>Priority</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((assignment) => {
              const course = assignment.course_id ? getCourse(assignment.course_id) : null;
              const path = assignment.path_id ? listPaths().find((entry) => entry.path_id === assignment.path_id) : null;
              return (
                <tr key={assignment.assignment_id}>
                  <td>{assignment.assignment_type}</td>
                  <td>{course?.title ?? path?.title ?? 'Unknown assignment'}</td>
                  <td>{assignment.due_date ?? 'None'}</td>
                  <td>{assignment.priority}</td>
                  <td><span className={`ciu-status-badge ${assignment.status === 'completed' ? 'completed' : assignment.status === 'in_progress' ? 'progress' : ''}`}>{assignment.status.replace('_', ' ')}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </SectionBlock>
    </PageSection>
  );
}

function QuizPanel({ context, courseId }: { context: AppContextValue; courseId: string }) {
  const quiz = getQuizForCourse(courseId);
  if (!quiz) return null;
  const questions = getQuizQuestions(quiz.quiz_id);
  const attempts = getQuizAttempts(quiz.quiz_id, context.currentUserId);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const submit = () => {
    if (questions.some((question) => !answers[question.question_id])) {
      context.notify('Please answer every question before submitting.', 'error');
      return;
    }
    try {
      const result = submitQuizAttempt(context.currentUserId, quiz.quiz_id, context.currentUserId, answers);
      context.refresh();
      context.notify(result.attempt.passed_flag ? 'Quiz passed and completion recorded.' : 'Quiz submitted. Review the result summary.');
      setAnswers({});
    } catch (error) {
      context.notify(error instanceof Error ? error.message : 'Quiz submission failed.', 'error');
    }
  };

  return (
    <SectionBlock title={quiz.title} description="Phase 1 supports multiple choice questions with persisted attempts and scoring.">
      <div className="ciu-quiz-layout">
        <div className="ciu-quiz-questions">
          {questions.map((question, index) => {
            const options = JSON.parse(question.answer_options_json) as string[];
            return (
              <div key={question.question_id} className="ciu-question-card">
                <div className="ciu-question-title">{index + 1}. {question.prompt}</div>
                <div className="ciu-option-list">
                  {options.map((option) => (
                    <label key={option} className="ciu-option">
                      <input
                        type="radio"
                        name={question.question_id}
                        checked={answers[question.question_id] === option}
                        onChange={() => setAnswers((current) => ({ ...current, [question.question_id]: option }))}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
          <button className="ciu-button primary" onClick={submit} type="button">Submit quiz</button>
        </div>

        <div className="ciu-side-summary">
          <InfoMetric label="Passing score" value={`${quiz.passing_score}%`} />
          <InfoMetric label="Attempts used" value={`${attempts.length}/${quiz.max_attempts}`} />
          <div className="ciu-attempt-history">
            {attempts.map((attempt) => (
              <div key={attempt.attempt_id} className="ciu-attempt-card">
                <div className="ciu-attempt-score">{attempt.score}%</div>
                <div className="ciu-muted">{attempt.passed_flag ? 'Passed' : 'Needs another attempt'}</div>
                <div className="ciu-muted">{formatDate(attempt.submitted_at)}</div>
              </div>
            ))}
            {attempts.length === 0 && <EmptyState label="No attempts submitted yet." compact />}
          </div>
        </div>
      </div>
    </SectionBlock>
  );
}

function AdminDashboardPage({ context }: { context: AppContextValue }) {
  const counts = useMemo(() => getDashboardCounts(), [context.refreshKey]);
  return (
    <PageSection>
      <HeroCard
        title="Admin dashboard"
        description="High-level operational counts for content, assets, assignments, and completions."
        action={
          <button
            className="ciu-button ghost"
            type="button"
            onClick={() => {
              resetDatabase();
              context.refresh();
              context.notify('Seed data reset to baseline.');
            }}
          >
            Reset demo data
          </button>
        }
      />
      <div className="ciu-grid ciu-grid-4">
        <MetricCard label="Courses" value={String(counts.courses)} hint="Published and draft courses" />
        <MetricCard label="Assets" value={String(counts.assets)} hint="UC volume metadata records" />
        <MetricCard label="Assignments" value={String(counts.assignments)} hint="Direct and path assignments" />
        <MetricCard label="Completions" value={String(counts.completions)} hint="Recorded course completions" />
      </div>
    </PageSection>
  );
}

function AdminCoursesPage({ context }: { context: AppContextValue }) {
  const courses = useMemo(() => listCourses(), [context.refreshKey]);
  const users = listUsers();
  const [editing, setEditing] = useState<LmsCourse | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Product Knowledge',
    level: 'Foundational',
    estimated_minutes: 30,
    owner_user_id: users[0]?.user_id ?? '',
    course_code: '',
    role_name: 'learner' as AppRole,
    function_name: 'Sales',
    product_area: 'Platform',
    market: 'Enterprise',
    required_flag: true,
  });

  const startEdit = (course: LmsCourse) => {
    const audience = getCourseAudience(course.course_id);
    setEditing(course);
    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      estimated_minutes: course.estimated_minutes,
      owner_user_id: course.owner_user_id,
      course_code: course.course_code,
      role_name: audience?.role_name ?? 'learner',
      function_name: audience?.function_name ?? 'Sales',
      product_area: audience?.product_area ?? 'Platform',
      market: audience?.market ?? 'Enterprise',
      required_flag: audience?.required_flag ?? true,
    });
  };

  const save = () => {
    if (!form.title.trim() || !form.description.trim()) {
      context.notify('Course title and description are required.', 'error');
      return;
    }
    upsertCourse(
      context.currentUserId,
      {
        course_id: editing?.course_id,
        title: form.title,
        description: form.description,
        category: form.category,
        level: form.level,
        estimated_minutes: Number(form.estimated_minutes),
        owner_user_id: form.owner_user_id,
        course_code: form.course_code || undefined,
        status: editing?.status ?? 'draft',
        version: editing?.version ?? '1.0',
      },
      {
        role_name: form.role_name,
        function_name: form.function_name,
        product_area: form.product_area,
        market: form.market,
        required_flag: form.required_flag,
      }
    );
    context.refresh();
    context.notify(editing ? 'Course updated.' : 'Course created.');
    setEditing(null);
    setForm({
      title: '',
      description: '',
      category: 'Product Knowledge',
      level: 'Foundational',
      estimated_minutes: 30,
      owner_user_id: users[0]?.user_id ?? '',
      course_code: '',
      role_name: 'learner',
      function_name: 'Sales',
      product_area: 'Platform',
      market: 'Enterprise',
      required_flag: true,
    });
  };

  return (
    <AdminPageLayout
      title="Course management"
      description="Create, edit, publish, and unpublish courses with audience metadata."
      form={(
        <div className="ciu-form-grid">
          <InputField label="Title" value={form.title} onChange={(value) => setForm((current) => ({ ...current, title: value }))} />
          <InputField label="Course code" value={form.course_code} onChange={(value) => setForm((current) => ({ ...current, course_code: value }))} />
          <TextAreaField label="Description" value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
          <SelectField label="Category" value={form.category} onChange={(value) => setForm((current) => ({ ...current, category: value }))} options={['Industry Knowledge', 'Product Knowledge', 'Role-Based Training', 'Onboarding']} />
          <SelectField label="Level" value={form.level} onChange={(value) => setForm((current) => ({ ...current, level: value }))} options={['Foundational', 'Intermediate', 'Advanced']} />
          <NumberField label="Estimated minutes" value={form.estimated_minutes} onChange={(value) => setForm((current) => ({ ...current, estimated_minutes: value }))} />
          <SelectField label="Owner" value={form.owner_user_id} onChange={(value) => setForm((current) => ({ ...current, owner_user_id: value }))} options={users.map((user) => ({ value: user.user_id, label: user.full_name }))} />
          <SelectField label="Role" value={form.role_name} onChange={(value) => setForm((current) => ({ ...current, role_name: value as AppRole }))} options={['learner', 'manager', 'admin']} />
          <InputField label="Function" value={form.function_name} onChange={(value) => setForm((current) => ({ ...current, function_name: value }))} />
          <InputField label="Product area" value={form.product_area} onChange={(value) => setForm((current) => ({ ...current, product_area: value }))} />
          <InputField label="Market" value={form.market} onChange={(value) => setForm((current) => ({ ...current, market: value }))} />
          <ToggleField label="Required" checked={form.required_flag} onChange={(value) => setForm((current) => ({ ...current, required_flag: value }))} />
          <div className="ciu-form-actions">
            <button className="ciu-button primary" type="button" onClick={save}>{editing ? 'Save course' : 'Create course'}</button>
            {editing && <button className="ciu-button ghost" type="button" onClick={() => setEditing(null)}>Cancel edit</button>}
          </div>
        </div>
      )}
    >
      <table className="ciu-table">
        <thead>
          <tr>
            <th>Course</th>
            <th>Category</th>
            <th>Status</th>
            <th>Audience</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => {
            const audience = getCourseAudience(course.course_id);
            return (
              <tr key={course.course_id}>
                <td>{course.title}</td>
                <td>{course.category}</td>
                <td><span className={`ciu-status-badge ${course.status === 'published' ? 'completed' : ''}`}>{course.status}</span></td>
                <td>{audience ? `${audience.function_name} · ${audience.product_area}` : 'Unassigned'}</td>
                <td className="ciu-table-actions">
                  <button className="ciu-link-button" type="button" onClick={() => startEdit(course)}>Edit</button>
                  <button className="ciu-link-button" type="button" onClick={() => { setCoursePublishStatus(context.currentUserId, course.course_id, course.status === 'published' ? 'draft' : 'published'); context.refresh(); context.notify(course.status === 'published' ? 'Course unpublished.' : 'Course published.'); }}>
                    {course.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </AdminPageLayout>
  );
}

function AdminModulesPage({ context }: { context: AppContextValue }) {
  const courses = useMemo(() => listCourses(), [context.refreshKey]);
  const [courseId, setCourseId] = useState(courses[0]?.course_id ?? '');
  const modules = courseId ? getCourseModules(courseId) : [];
  const assets = listAssets();
  const [editing, setEditing] = useState<LmsCourseModule | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    content_type: 'document' as ContentType,
    estimated_minutes: 10,
    required_flag: true,
    asset_id: '',
  });

  const save = () => {
    if (!courseId || !form.title.trim()) {
      context.notify('Select a course and provide a title.', 'error');
      return;
    }
    upsertModule(context.currentUserId, {
      module_id: editing?.module_id,
      course_id: courseId,
      module_order: editing?.module_order,
      title: form.title,
      description: form.description,
      content_type: form.content_type,
      estimated_minutes: Number(form.estimated_minutes),
      required_flag: form.required_flag,
      asset_id: form.asset_id || null,
    });
    context.refresh();
    context.notify(editing ? 'Module updated.' : 'Module created.');
    setEditing(null);
    setForm({ title: '', description: '', content_type: 'document', estimated_minutes: 10, required_flag: true, asset_id: '' });
  };

  const moveModule = (moduleId: string, direction: -1 | 1) => {
    const currentIndex = modules.findIndex((module) => module.module_id === moduleId);
    const nextIndex = currentIndex + direction;
    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= modules.length) return;
    const reordered = [...modules];
    const [item] = reordered.splice(currentIndex, 1);
    reordered.splice(nextIndex, 0, item);
    reorderModules(context.currentUserId, courseId, reordered.map((module) => module.module_id));
    context.refresh();
    context.notify('Module order updated.');
  };

  return (
    <AdminPageLayout
      title="Module management"
      description="Create, edit, and reorder modules within a selected course."
      form={(
        <div className="ciu-form-grid">
          <SelectField label="Course" value={courseId} onChange={setCourseId} options={courses.map((course) => ({ value: course.course_id, label: course.title }))} />
          <InputField label="Title" value={form.title} onChange={(value) => setForm((current) => ({ ...current, title: value }))} />
          <TextAreaField label="Description" value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
          <SelectField label="Content type" value={form.content_type} onChange={(value) => setForm((current) => ({ ...current, content_type: value as ContentType }))} options={['document', 'video', 'article', 'interactive']} />
          <NumberField label="Estimated minutes" value={form.estimated_minutes} onChange={(value) => setForm((current) => ({ ...current, estimated_minutes: value }))} />
          <SelectField label="Asset" value={form.asset_id} onChange={(value) => setForm((current) => ({ ...current, asset_id: value }))} options={[{ value: '', label: 'No asset' }, ...assets.map((asset) => ({ value: asset.asset_id, label: asset.asset_name }))]} />
          <ToggleField label="Required" checked={form.required_flag} onChange={(value) => setForm((current) => ({ ...current, required_flag: value }))} />
          <div className="ciu-form-actions">
            <button className="ciu-button primary" type="button" onClick={save}>{editing ? 'Save module' : 'Create module'}</button>
          </div>
        </div>
      )}
    >
      <div className="ciu-module-list">
        {modules.map((module) => (
          <div key={module.module_id} className="ciu-module-row">
            <div>
              <div className="ciu-module-title">{module.module_order}. {module.title}</div>
              <div className="ciu-muted">{module.description}</div>
            </div>
            <div className="ciu-table-actions">
              <button
                className="ciu-link-button"
                type="button"
                onClick={() => {
                  setEditing(module);
                  setForm({
                    title: module.title,
                    description: module.description,
                    content_type: module.content_type,
                    estimated_minutes: module.estimated_minutes,
                    required_flag: module.required_flag,
                    asset_id: module.asset_id ?? '',
                  });
                }}
              >
                Edit
              </button>
              <button className="ciu-link-button" type="button" onClick={() => moveModule(module.module_id, -1)}>Up</button>
              <button className="ciu-link-button" type="button" onClick={() => moveModule(module.module_id, 1)}>Down</button>
            </div>
          </div>
        ))}
      </div>
    </AdminPageLayout>
  );
}

function AdminAssetsPage({ context }: { context: AppContextValue }) {
  const assets = useMemo(() => listAssets(), [context.refreshKey]);
  const courses = listCourses();
  const [form, setForm] = useState({
    asset_name: '',
    asset_type: 'pdf' as AssetType,
    uc_volume_path: '',
    mime_type: 'application/pdf',
    transcript_path: '',
    tags_json: '[]',
    product_area: 'Platform',
    market_segment: 'Enterprise',
    confidentiality_level: 'internal',
    uploaded_by: context.currentUserId,
    course_id: courses[0]?.course_id ?? '',
  });

  const save = () => {
    if (!form.asset_name.trim() || !form.uc_volume_path.trim()) {
      context.notify('Asset name and UC Volume path are required.', 'error');
      return;
    }
    const asset = upsertAsset(context.currentUserId, form);
    if (form.course_id) {
      linkAssetToCourse(context.currentUserId, form.course_id, asset.asset_id);
    }
    context.refresh();
    context.notify('Asset metadata saved.');
    setForm((current) => ({ ...current, asset_name: '', uc_volume_path: '', transcript_path: '' }));
  };

  return (
    <AdminPageLayout
      title="Asset management"
      description="Manage UC Volume-backed asset metadata and link assets to courses."
      form={(
        <div className="ciu-form-grid">
          <InputField label="Asset name" value={form.asset_name} onChange={(value) => setForm((current) => ({ ...current, asset_name: value }))} />
          <SelectField label="Asset type" value={form.asset_type} onChange={(value) => setForm((current) => ({ ...current, asset_type: value as AssetType }))} options={['pdf', 'video', 'deck', 'link', 'doc']} />
          <InputField label="UC Volume path" value={form.uc_volume_path} onChange={(value) => setForm((current) => ({ ...current, uc_volume_path: value }))} />
          <InputField label="MIME type" value={form.mime_type} onChange={(value) => setForm((current) => ({ ...current, mime_type: value }))} />
          <InputField label="Transcript path" value={form.transcript_path} onChange={(value) => setForm((current) => ({ ...current, transcript_path: value }))} />
          <InputField label="Tags JSON" value={form.tags_json} onChange={(value) => setForm((current) => ({ ...current, tags_json: value }))} />
          <InputField label="Product area" value={form.product_area} onChange={(value) => setForm((current) => ({ ...current, product_area: value }))} />
          <InputField label="Market segment" value={form.market_segment} onChange={(value) => setForm((current) => ({ ...current, market_segment: value }))} />
          <InputField label="Confidentiality" value={form.confidentiality_level} onChange={(value) => setForm((current) => ({ ...current, confidentiality_level: value }))} />
          <SelectField label="Link to course" value={form.course_id} onChange={(value) => setForm((current) => ({ ...current, course_id: value }))} options={courses.map((course) => ({ value: course.course_id, label: course.title }))} />
          <div className="ciu-form-actions">
            <button className="ciu-button primary" type="button" onClick={save}>Save asset</button>
          </div>
        </div>
      )}
    >
      <table className="ciu-table">
        <thead>
          <tr>
            <th>Asset</th>
            <th>Type</th>
            <th>Product area</th>
            <th>Path</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.asset_id}>
              <td>{asset.asset_name}</td>
              <td>{asset.asset_type}</td>
              <td>{asset.product_area}</td>
              <td><code>{asset.uc_volume_path}</code></td>
            </tr>
          ))}
        </tbody>
      </table>
    </AdminPageLayout>
  );
}

function AdminPathsPage({ context }: { context: AppContextValue }) {
  const paths = useMemo(() => listPaths(), [context.refreshKey]);
  const courses = listCourses();
  const [selectedCourses, setSelectedCourses] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState({
    title: '',
    description: '',
    audience: '',
    status: 'active',
  });

  const save = () => {
    if (!form.title.trim()) {
      context.notify('Path title is required.', 'error');
      return;
    }
    const entries = Object.entries(selectedCourses)
      .filter(([, checked]) => checked)
      .map(([course_id], index) => ({ course_id, sequence_number: index + 1, required_flag: index < 3 }));
    upsertLearningPath(context.currentUserId, form, entries);
    context.refresh();
    context.notify('Learning path saved.');
    setForm({ title: '', description: '', audience: '', status: 'active' });
    setSelectedCourses({});
  };

  return (
    <AdminPageLayout
      title="Learning path management"
      description="Create or edit learning paths and assign ordered courses."
      form={(
        <div className="ciu-form-grid">
          <InputField label="Title" value={form.title} onChange={(value) => setForm((current) => ({ ...current, title: value }))} />
          <TextAreaField label="Description" value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} />
          <InputField label="Audience" value={form.audience} onChange={(value) => setForm((current) => ({ ...current, audience: value }))} />
          <InputField label="Status" value={form.status} onChange={(value) => setForm((current) => ({ ...current, status: value }))} />
          <div className="ciu-checkbox-group">
            {courses.map((course) => (
              <label key={course.course_id} className="ciu-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(selectedCourses[course.course_id])}
                  onChange={(event) => setSelectedCourses((current) => ({ ...current, [course.course_id]: event.target.checked }))}
                />
                <span>{course.title}</span>
              </label>
            ))}
          </div>
          <div className="ciu-form-actions">
            <button className="ciu-button primary" type="button" onClick={save}>Save path</button>
          </div>
        </div>
      )}
    >
      <div className="ciu-card-grid">
        {paths.map((path) => {
          const entries = getLearningPathCourses(path.path_id);
          return (
            <div key={path.path_id} className="ciu-card">
              <h3>{path.title}</h3>
              <p>{path.description}</p>
              <div className="ciu-muted">{entries.length} course(s)</div>
            </div>
          );
        })}
      </div>
    </AdminPageLayout>
  );
}

function AdminAssignmentsPage({ context }: { context: AppContextValue }) {
  const assignments = useMemo(() => listAssignments(), [context.refreshKey]);
  const users = listUsers();
  const courses = listCourses();
  const paths = listPaths();
  const [form, setForm] = useState({
    user_id: users[0]?.user_id ?? '',
    course_id: courses[0]?.course_id ?? '',
    path_id: '',
    assignment_type: 'course' as 'course' | 'learning_path',
    priority: 'medium' as LearningPriority,
    status: 'assigned' as LmsAssignment['status'],
    due_date: '',
  });

  const save = () => {
    if (!form.user_id || (form.assignment_type === 'course' && !form.course_id) || (form.assignment_type === 'learning_path' && !form.path_id)) {
      context.notify('Choose a user and target content.', 'error');
      return;
    }
    upsertAssignment(context.currentUserId, {
      user_id: form.user_id,
      course_id: form.assignment_type === 'course' ? form.course_id : null,
      path_id: form.assignment_type === 'learning_path' ? form.path_id : null,
      assigned_by: context.currentUserId,
      assignment_type: form.assignment_type,
      priority: form.priority,
      status: form.status,
      due_date: form.due_date || null,
    });
    context.refresh();
    context.notify('Assignment saved.');
  };

  return (
    <AdminPageLayout
      title="Assignment management"
      description="Assign courses or learning paths to users with due dates and required/optional handling."
      form={(
        <div className="ciu-form-grid">
          <SelectField label="User" value={form.user_id} onChange={(value) => setForm((current) => ({ ...current, user_id: value }))} options={users.map((user) => ({ value: user.user_id, label: user.full_name }))} />
          <SelectField label="Type" value={form.assignment_type} onChange={(value) => setForm((current) => ({ ...current, assignment_type: value as 'course' | 'learning_path' }))} options={['course', 'learning_path']} />
          {form.assignment_type === 'course'
            ? <SelectField label="Course" value={form.course_id} onChange={(value) => setForm((current) => ({ ...current, course_id: value }))} options={courses.map((course) => ({ value: course.course_id, label: course.title }))} />
            : <SelectField label="Learning path" value={form.path_id} onChange={(value) => setForm((current) => ({ ...current, path_id: value }))} options={paths.map((path) => ({ value: path.path_id, label: path.title }))} />}
          <SelectField label="Priority" value={form.priority} onChange={(value) => setForm((current) => ({ ...current, priority: value as LearningPriority }))} options={['low', 'medium', 'high']} />
          <SelectField label="Status" value={form.status} onChange={(value) => setForm((current) => ({ ...current, status: value as LmsAssignment['status'] }))} options={['assigned', 'in_progress', 'completed']} />
          <InputField label="Due date" value={form.due_date} onChange={(value) => setForm((current) => ({ ...current, due_date: value }))} placeholder="YYYY-MM-DD" />
          <div className="ciu-form-actions">
            <button className="ciu-button primary" type="button" onClick={save}>Save assignment</button>
          </div>
        </div>
      )}
    >
      <table className="ciu-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Assignment</th>
            <th>Type</th>
            <th>Due</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {assignments.map((assignment) => (
            <tr key={assignment.assignment_id}>
              <td>{users.find((user) => user.user_id === assignment.user_id)?.full_name ?? assignment.user_id}</td>
              <td>{assignment.course_id ? getCourse(assignment.course_id)?.title : paths.find((path) => path.path_id === assignment.path_id)?.title}</td>
              <td>{assignment.assignment_type}</td>
              <td>{assignment.due_date ?? 'None'}</td>
              <td>{assignment.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </AdminPageLayout>
  );
}

function AdminPageLayout({
  title,
  description,
  form,
  children,
}: {
  title: string;
  description: string;
  form: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <PageSection>
      <HeroCard title={title} description={description} />
      <div className="ciu-admin-layout">
        <div className="ciu-card">{form}</div>
        <div className="ciu-card">{children}</div>
      </div>
    </PageSection>
  );
}

function CourseCard({ course, userId }: { course: LmsCourse; userId: string }) {
  const progress = getCourseProgressSummary(userId, course.course_id);
  const audience = getCourseAudience(course.course_id);
  return (
    <Link className="ciu-card ciu-course-card" to={`/catalog/${course.course_id}`}>
      <div className="ciu-card-header">
        <div>
          <h3>{course.title}</h3>
          <p>{course.description}</p>
        </div>
        <span className={`ciu-status-badge ${progress.completionStatus === 'completed' ? 'completed' : progress.percentComplete > 0 ? 'progress' : ''}`}>
          {progress.completionStatus.replace('_', ' ')}
        </span>
      </div>
      <div className="ciu-pill-row">
        <span className="ciu-pill">{course.category}</span>
        <span className="ciu-pill">{course.level}</span>
        <span className="ciu-pill">{course.estimated_minutes} min</span>
      </div>
      {audience && <div className="ciu-muted">{audience.function_name} · {audience.product_area} · {audience.market}</div>}
      <ProgressWidget value={progress.percentComplete} label={`${progress.completedModules}/${progress.totalModules} modules complete`} compact />
    </Link>
  );
}

function CourseRowList({ courses, userId, emptyLabel }: { courses: LmsCourse[]; userId: string; emptyLabel: string }) {
  return (
    <div className="ciu-course-row-list">
      {courses.map((course) => {
        const progress = getCourseProgressSummary(userId, course.course_id);
        return (
          <Link key={course.course_id} className="ciu-course-row-card" to={`/catalog/${course.course_id}`}>
            <div>
              <div className="ciu-course-row-title">{course.title}</div>
              <div className="ciu-muted">{course.category} · {course.level} · {course.estimated_minutes} min</div>
            </div>
            <div className="ciu-course-row-progress">
              <ProgressWidget value={progress.percentComplete} label={progress.completionStatus.replace('_', ' ')} compact />
            </div>
          </Link>
        );
      })}
      {courses.length === 0 && <EmptyState label={emptyLabel} compact />}
    </div>
  );
}

function PageSection({ children }: { children: React.ReactNode }) {
  return <div className="ciu-page-section">{children}</div>;
}

function HeroCard({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <section className="ciu-hero-card">
      <div>
        <div className="ciu-hero-kicker"><Sparkles size={15} /> Phase 1 MVP</div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action}
    </section>
  );
}

function MetricCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="ciu-metric-card">
      <div className="ciu-metric-value">{value}</div>
      <div className="ciu-metric-label">{label}</div>
      <div className="ciu-metric-hint">{hint}</div>
    </div>
  );
}

function SectionBlock({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="ciu-section-block">
      <div className="ciu-section-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
      <div className="ciu-card">{children}</div>
    </section>
  );
}

function ProgressWidget({ value, label, compact = false }: { value: number; label: string; compact?: boolean }) {
  return (
    <div className={`ciu-progress-widget ${compact ? 'is-compact' : ''}`}>
      <div className="ciu-progress-label-row">
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div className="ciu-progress-track">
        <div className="ciu-progress-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function InfoMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="ciu-info-metric">
      <div className="ciu-muted">{label}</div>
      <strong>{value}</strong>
    </div>
  );
}

function EmptyState({ label, compact = false }: { label: string; compact?: boolean }) {
  return <div className={`ciu-empty-state ${compact ? 'is-compact' : ''}`}>{label}</div>;
}

function InputField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <label className="ciu-input-label">
      {label}
      <input className="ciu-input" value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function TextAreaField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="ciu-input-label ciu-input-label-span-2">
      {label}
      <textarea className="ciu-input ciu-textarea" value={value} onChange={(event) => onChange(event.target.value)} rows={4} />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<string | { value: string; label: string }>;
}) {
  const normalized = options.map((option) => typeof option === 'string' ? { value: option, label: option } : option);
  return (
    <label className="ciu-input-label">
      {label}
      <select className="ciu-input" value={value} onChange={(event) => onChange(event.target.value)}>
        {normalized.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="ciu-input-label">
      {label}
      <input className="ciu-input" type="number" value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function ToggleField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="ciu-checkbox-row">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function matchesText(values: string[], search: string) {
  if (!search.trim()) return true;
  return values.some((value) => value.toLowerCase().includes(search.toLowerCase()));
}

function uniqueValues(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function matchesFilter(value: string, filter: string) {
  return filter === 'all' || value === filter;
}

function matchesRequired(value: boolean, filter: string) {
  if (filter === 'all') return true;
  return filter === 'required' ? value : !value;
}

function matchesStatus(value: string, filter: string) {
  return filter === 'all' || value === filter;
}

function formatDate(value: string | null) {
  if (!value) return 'Not submitted';
  return new Date(value).toLocaleDateString();
}

export default function LmsApp() {
  return (
    <BrowserRouter>
      <AppFrame />
    </BrowserRouter>
  );
}
