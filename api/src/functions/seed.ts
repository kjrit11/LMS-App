import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from '@azure/functions';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { CosmosClient } from '@azure/cosmos';
import { getContainer, CONTAINERS } from '../lib/cosmosClient';
import { initializeDatabase } from '../lib/initContainers';
import { writeAuditLog, AUDIT_ACTIONS } from '../lib/auditLogger';

const SEED_USERS = [
  { email: 'kevin.ritter@alterahealth.com', password: 'kevin1173', displayName: 'Kevin Ritter', role: 'admin' },
  { email: 'demo@careintelligence.com', password: 'CareDemo2026!', displayName: 'Sarah Chen', role: 'care_coordinator' },
  { email: 'manager@careintelligence.com', password: 'CareManager2026!', displayName: 'Marcus Johnson', role: 'manager' },
  { email: 'julie.greer@alterahealth.com', password: 'julie998877', displayName: 'Julie Greer', role: 'demo_user' },
  { email: 'corrine.micklos@alterahealth.com', password: 'corrine112233', displayName: 'Corrine Mecklos', role: 'demo_user' },
  { email: 'laura.lee-rodgers@alterahealth.com', password: 'laura335577', displayName: 'Laura Lee Rogers', role: 'demo_user' },
  { email: 'kris.geis@alterahealth.com', password: 'kris2468', displayName: 'Kris Geis', role: 'demo_user' },
  { email: 'zeevi.vigdar@alterahealth.com', password: 'zeevi11447788', displayName: 'Zeevi Vigdar', role: 'demo_user' },
  { email: 'mihaela.titiliuc@alterahealth.com', password: 'amanda447799', displayName: 'Mihaela Titiliuc', role: 'demo_user' },
  { email: 'brooke.hill@alterahealth.com', password: 'brooke357912', displayName: 'Brooke Hill', role: 'demo_user' },
  { email: 'abhishek.mishra@alterahealth.com', password: 'abishek13579', displayName: 'Abhishek Mishra', role: 'demo_user' },
  { email: 'kylie.youngclaus@alterahealth.com', password: 'kylie246824', displayName: 'Kylie Youngclaus', role: 'demo_user' },
];

const SEED_PATIENTS = [
  {
    memberId: 'MBR-001',
    firstName: 'Robert',
    lastName: 'Martinez',
    dob: '1958-03-15',
    age: 67,
    gender: 'Male',
    phone: '(555) 234-5678',
    email: 'robert.martinez@email.com',
    address: '456 Oak Lane, Austin, TX 78701',
    pcp: 'Dr. Sarah Williams',
    riskLevel: 'HIGH',
    raf: 2.45,
    programs: ['Medicare Advantage', 'Chronic Care Management'],
    payer: 'Medicare',
    conditions: ['Type 2 Diabetes', 'Hypertension', 'CKD Stage 3'],
    medications: ['Metformin 1000mg BID', 'Lisinopril 20mg daily', 'Atorvastatin 40mg daily'],
  },
  {
    memberId: 'MBR-002',
    firstName: 'Eleanor',
    lastName: 'Chen',
    dob: '1945-11-22',
    age: 80,
    gender: 'Female',
    phone: '(555) 345-6789',
    email: 'eleanor.chen@email.com',
    address: '789 Maple Dr, Portland, OR 97201',
    pcp: 'Dr. James Park',
    riskLevel: 'HIGH',
    raf: 3.12,
    programs: ['Medicare Advantage', 'Transitions of Care'],
    payer: 'Medicare',
    conditions: ['Heart Failure', 'Atrial Fibrillation', 'COPD', 'Depression'],
    medications: ['Carvedilol 25mg BID', 'Apixaban 5mg BID', 'Fluticasone/Salmeterol inhaler'],
  },
  {
    memberId: 'MBR-003',
    firstName: 'James',
    lastName: 'Thompson',
    dob: '1972-07-08',
    age: 53,
    gender: 'Male',
    phone: '(555) 456-7890',
    email: 'james.thompson@email.com',
    address: '321 Pine St, Denver, CO 80201',
    pcp: 'Dr. Maria Garcia',
    riskLevel: 'MEDIUM',
    raf: 1.65,
    programs: ['Commercial HMO', 'Behavioral Health Integration'],
    payer: 'Commercial',
    conditions: ['Type 2 Diabetes', 'Obesity', 'Anxiety'],
    medications: ['Ozempic 1mg weekly', 'Sertraline 100mg daily'],
  },
  {
    memberId: 'MBR-004',
    firstName: 'Maria',
    lastName: 'Santos',
    dob: '1960-01-30',
    age: 66,
    gender: 'Female',
    phone: '(555) 567-8901',
    email: 'maria.santos@email.com',
    address: '654 Elm Ave, Phoenix, AZ 85001',
    pcp: 'Dr. David Lee',
    riskLevel: 'MEDIUM',
    raf: 1.89,
    programs: ['Medicaid', 'Care Coordination'],
    payer: 'Medicaid',
    conditions: ['Hypertension', 'Asthma', 'Osteoarthritis'],
    medications: ['Amlodipine 10mg daily', 'Albuterol inhaler PRN', 'Meloxicam 15mg daily'],
  },
  {
    memberId: 'MBR-005',
    firstName: 'William',
    lastName: 'Johnson',
    dob: '1950-09-12',
    age: 75,
    gender: 'Male',
    phone: '(555) 678-9012',
    email: 'william.johnson@email.com',
    address: '987 Cedar Blvd, Seattle, WA 98101',
    pcp: 'Dr. Rachel Kim',
    riskLevel: 'HIGH',
    raf: 2.78,
    programs: ['Medicare Advantage', 'Complex Care Management'],
    payer: 'Medicare',
    conditions: ['COPD', 'Heart Failure', 'Type 2 Diabetes', 'CKD Stage 4'],
    medications: ['Tiotropium inhaler daily', 'Furosemide 40mg daily', 'Insulin Glargine 30u daily'],
  },
];

function createCareGaps(memberId: string, memberName: string) {
  const now = new Date().toISOString();
  return [
    { id: uuidv4(), memberId, memberName, measure: 'HbA1c Testing', status: 'Open', dueDate: '2026-06-30', priority: 'High', createdAt: now, updatedAt: now, deleted: false },
    { id: uuidv4(), memberId, memberName, measure: 'Breast Cancer Screening', status: 'Open', dueDate: '2026-12-31', priority: 'Medium', createdAt: now, updatedAt: now, deleted: false },
    { id: uuidv4(), memberId, memberName, measure: 'Colorectal Cancer Screening', status: 'Open', dueDate: '2026-12-31', priority: 'Medium', createdAt: now, updatedAt: now, deleted: false },
  ];
}

function createAssessment(memberId: string, memberName: string) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    memberId,
    memberName,
    instrumentId: 'HRA-2026',
    type: 'Health Risk Assessment',
    status: 'Completed',
    completedAt: now,
    score: 72,
    riskLevel: 'Moderate',
    createdAt: now,
    updatedAt: now,
    createdBy: 'demo@careintelligence.com',
    deleted: false,
  };
}

function createOutreach(memberId: string, memberName: string) {
  const now = new Date().toISOString();
  return [
    { id: uuidv4(), memberId, memberName, channel: 'Phone', direction: 'Outbound', outcome: 'Reached - Discussed', summary: 'Initial outreach - discussed care plan goals', timestamp: now, createdAt: now, updatedAt: now, createdBy: 'demo@careintelligence.com', deleted: false },
    { id: uuidv4(), memberId, memberName, channel: 'Phone', direction: 'Outbound', outcome: 'Voicemail', summary: 'Follow-up call - left message', timestamp: new Date(Date.now() - 7 * 86400000).toISOString(), createdAt: now, updatedAt: now, createdBy: 'demo@careintelligence.com', deleted: false },
  ];
}

async function seedHandler(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const allowSeed = process.env.ALLOW_SEED;
  if (allowSeed !== 'true') {
    return { status: 403, jsonBody: { error: 'Seeding is disabled. Set ALLOW_SEED=true to enable.' } };
  }

  const seedSecret = process.env.SEED_SECRET;
  if (seedSecret) {
    let body: { secret?: string } = {};
    try { body = (await request.json()) as typeof body; } catch { /* ignore */ }
    const providedSecret = request.headers.get('x-seed-secret') || body.secret;
    if (providedSecret !== seedSecret) {
      return { status: 403, jsonBody: { error: 'Invalid seed secret' } };
    }
  }

  try {
    // Initialize containers
    const connectionString = process.env.COSMOS_CONNECTION_STRING;
    if (!connectionString) {
      return { status: 500, jsonBody: { error: 'COSMOS_CONNECTION_STRING not configured' } };
    }
    const cosmosClient = new CosmosClient(connectionString);
    const containerResults = await initializeDatabase(cosmosClient);

    const results: string[] = [...containerResults];

    // Seed users
    const usersContainer = getContainer(CONTAINERS.USERS);
    for (const user of SEED_USERS) {
      const hash = await bcrypt.hash(user.password, 10);
      const now = new Date().toISOString();
      const userId = uuidv4();
      try {
        const { resources: existing } = await usersContainer.items
          .query({ query: 'SELECT c.id FROM c WHERE c.email = @email', parameters: [{ name: '@email', value: user.email }] })
          .fetchAll();

        if (existing.length > 0) {
          // Update existing user
          const prev = (await usersContainer.items.query({ query: 'SELECT * FROM c WHERE c.email = @email', parameters: [{ name: '@email', value: user.email }] }).fetchAll()).resources[0];
          await usersContainer.item(prev.id, user.email).replace({
            ...prev,
            passwordHash: hash,
            displayName: user.displayName,
            role: user.role,
            isActive: true,
            updatedAt: now,
          });
          results.push(`Updated user: ${user.email} (${user.role})`);
        } else {
          await usersContainer.items.create({
            id: userId,
            email: user.email,
            passwordHash: hash,
            displayName: user.displayName,
            role: user.role,
            personaId: null,
            isActive: true,
            createdAt: now,
            updatedAt: now,
            createdBy: 'system-seed',
          });
          results.push(`Created user: ${user.email} (${user.role})`);
        }
      } catch (err) {
        results.push(`Error seeding ${user.email}: ${(err as Error).message}`);
      }
    }

    // Seed patients
    const patientsContainer = getContainer(CONTAINERS.PATIENTS);
    const careGapsContainer = getContainer(CONTAINERS.CAREGAPS);
    const assessmentsContainer = getContainer(CONTAINERS.ASSESSMENTS);
    const outreachContainer = getContainer(CONTAINERS.OUTREACH);

    for (const patient of SEED_PATIENTS) {
      const now = new Date().toISOString();
      const memberName = `${patient.firstName} ${patient.lastName}`;
      try {
        // Check if patient already exists
        const { resources: existing } = await patientsContainer.items
          .query({ query: 'SELECT c.id FROM c WHERE c.memberId = @mid', parameters: [{ name: '@mid', value: patient.memberId }] })
          .fetchAll();

        if (existing.length === 0) {
          await patientsContainer.items.create({
            id: uuidv4(),
            ...patient,
            createdAt: now,
            updatedAt: now,
            createdBy: 'system-seed',
            deleted: false,
          });

          // Seed care gaps
          const gaps = createCareGaps(patient.memberId, memberName);
          for (const gap of gaps) {
            await careGapsContainer.items.create(gap);
          }

          // Seed assessment
          const assessment = createAssessment(patient.memberId, memberName);
          await assessmentsContainer.items.create(assessment);

          // Seed outreach
          const outreachRecords = createOutreach(patient.memberId, memberName);
          for (const record of outreachRecords) {
            await outreachContainer.items.create(record);
          }

          results.push(`Created patient: ${memberName} (${patient.memberId}) with care gaps, assessment, outreach`);
        } else {
          results.push(`Patient already exists: ${memberName} (${patient.memberId})`);
        }
      } catch (err) {
        results.push(`Error seeding patient ${patient.memberId}: ${(err as Error).message}`);
      }
    }

    // Seed audit log entries
    for (const user of SEED_USERS) {
      writeAuditLog({
        performedBy: 'system-seed',
        performedByName: 'System Seed',
        role: 'system',
        action: AUDIT_ACTIONS.USER_REGISTERED,
        entity: CONTAINERS.USERS,
        newValue: { email: user.email, role: user.role },
      });
    }

    for (const patient of SEED_PATIENTS) {
      writeAuditLog({
        performedBy: 'system-seed',
        performedByName: 'System Seed',
        role: 'system',
        action: AUDIT_ACTIONS.CREATE_PATIENT,
        entity: CONTAINERS.PATIENTS,
        memberId: patient.memberId,
        memberName: `${patient.firstName} ${patient.lastName}`,
        newValue: { memberId: patient.memberId },
      });
    }

    return {
      status: 200,
      jsonBody: {
        message: 'Seed completed',
        results,
      },
    };
  } catch (error) {
    context.log('Seed error:', error);
    return { status: 500, jsonBody: { error: 'Seed failed', details: (error as Error).message } };
  }
}

app.http('seed', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'seed',
  handler: seedHandler,
});
