# CareIntelligence Platform — Data Entry Inventory

All screens, forms, and components where users can enter, edit, or save data.

## Authentication
| Screen | File | Data Collected |
|--------|------|---------------|
| Demo Login | `DemoLoginScreen.tsx` | email, password |
| Admin Login | `AdminLoginScreen.tsx` | email, password |
| Market Selection | `MarketSelectionScreen.tsx` | market ID (dropdown) |

## Admin Settings (`AdminSettings.tsx`)
| Section | Data Collected |
|---------|---------------|
| Navigation Config | Section names, icons, ordering, visibility |
| AI Model Inventory | Model name, type, category, tier, status, description, system prompts |
| User Management | Email, password, display name, role, persona ID |
| Platform Branding | Navbar title, sidebar title, accent colors, logo URL |
| Personas | Persona names, quality programs, LOB associations |
| Markets | Market IDs, labels, configurations |

## Care Management — Assessments
| Screen | File | Data Collected |
|--------|------|---------------|
| Assessment Form | `AssessmentForm.tsx` | Instrument answers (radio buttons), scoring, severity |
| Section Demographics | `SectionDemographics.tsx` | Read-only display |
| Section Behavioral Health | `SectionBehavioralHealth.tsx` | Behavioral health screening inputs |
| Section Care Plan | `SectionCarePlan.tsx` | Care plan section inputs |
| Section Conditions | `SectionConditions.tsx` | Clinical condition inputs |
| Section Functional | `SectionFunctional.tsx` | Functional assessment inputs |
| Section Risk Strat | `SectionRiskStrat.tsx` | Risk stratification inputs |
| Section SDoH | `SectionSDoH.tsx` | Social determinants inputs |
| Section Signatures | `SectionSignatures.tsx` | Signature/confirmation fields |
| Section Utilization | `SectionUtilization.tsx` | Utilization data inputs |

## Care Management — Care Plans
| Screen | File | Data Collected |
|--------|------|---------------|
| Goal Editor | `GoalEditor.tsx` | Title, category, priority, target date, baseline/current value, progress % |
| Task Editor | `TaskEditor.tsx` | Title, status, priority, due date, assignee, linked goal |
| Care Plan Timeline | `CarePlanTimeline.tsx` | Timeline display (minimal input) |

## Care Management — Documentation
| Screen | File | Data Collected |
|--------|------|---------------|
| Note Editor | `NoteEditor.tsx` | Template selection, section values (template-based textareas) |

## Care Management — Outreach & Contact
| Screen | File | Data Collected |
|--------|------|---------------|
| Contact Log Modal | `ContactLogModal.tsx` | Channel, direction, outcome, summary, closed loop |
| Documentation Section | `SectionDocumentation.tsx` | Date, time, channel, outcome, duration, member response, clinical findings, auto-note |
| Follow-Up Section | `SectionFollowUp.tsx` | Follow-up date/channel, reasons, final outcome, escalation, consent, summary |
| Campaign Builder | `CampaignBuilder.tsx` | Campaign name, target criteria, channels, schedule, start/end dates |

## Care Management — Referrals
| Screen | File | Data Collected |
|--------|------|---------------|
| Referral Form | `ReferralForm.tsx` | Referral type, referring/receiving provider, reason, urgency, auth required |

## Cohort Management
| Screen | File | Data Collected |
|--------|------|---------------|
| Cohort Builder | `CohortBuilder.tsx` | Name, description, color, age range, gender, risk level, conditions, RAF range, payer, programs, care gap measures/status |
| Condition Picker | `ConditionPicker.tsx` | Selected conditions (multi-select) |
| Care Gap Picker | `CareGapPicker.tsx` | Selected care gap measures (multi-select) |

## Read-Only Screens (no data entry)
- `PatientRecord.tsx` — Patient demographics, clinical data display
- `PatientSearch.tsx` — Search/filter only
- `PatientSearchModal.tsx` — Search/select only
- `PatientDrillList.tsx` — Filtered patient list display
- `DrillThroughView.tsx` — Drill-through analytics display
- `QualityProgramsHub.tsx` — Quality program navigation
- `LobDetailHub.tsx` — LOB detail dashboard
- `CareCoordinatorDashboard.tsx` — Work queue, metrics (read-only)

## Persistence Targets (Cosmos DB Containers)
| Container | Stores Data From |
|-----------|-----------------|
| `users` | Login, Registration, Admin User Management |
| `patients` | Patient demographics (future edit capability) |
| `assessments` | AssessmentForm, all assessment sections |
| `careplans` | GoalEditor, TaskEditor, Care Plan metadata |
| `caregaps` | Care gap closure actions |
| `notes` | NoteEditor |
| `outreach` | ContactLogModal, SectionDocumentation, SectionFollowUp, CampaignBuilder |
| `referrals` | ReferralForm |
| `auditlog` | All write operations across the platform |
| `appconfig` | AdminSettings (nav, branding, AI models, personas, markets) |
