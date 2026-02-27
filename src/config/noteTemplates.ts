import type { NoteTemplate } from '@/types';

export const NOTE_TEMPLATES: NoteTemplate[] = [
  {
    id: 'initial-assessment',
    name: 'Initial Assessment',
    category: 'Assessment',
    icon: 'clipboard-check',
    sections: [
      { heading: 'Chief Complaint / Reason for Assessment', placeholder: 'Describe the primary reason for this assessment...' },
      { heading: 'History of Present Illness', placeholder: 'Document relevant medical history and current symptoms...', autoPopulateField: 'conditions' },
      { heading: 'Current Medications', placeholder: 'List current medications and any adherence concerns...', autoPopulateField: 'medications' },
      { heading: 'Assessment Summary', placeholder: 'Summarize findings and clinical impression...', autoPopulateField: 'riskLevel' },
      { heading: 'Plan', placeholder: 'Document care plan, referrals, and next steps...' },
    ],
  },
  {
    id: 'follow-up',
    name: 'Follow-Up',
    category: 'Progress',
    icon: 'repeat',
    sections: [
      { heading: 'Interval History', placeholder: 'Describe changes since last encounter...' },
      { heading: 'Current Status', placeholder: 'Document current clinical status and self-reported health...', autoPopulateField: 'conditions' },
      { heading: 'Care Plan Progress', placeholder: 'Review goals and task completion...' },
      { heading: 'Plan Updates', placeholder: 'Document any changes to the care plan...' },
    ],
  },
  {
    id: 'care-coordination',
    name: 'Care Coordination',
    category: 'Coordination',
    icon: 'users',
    sections: [
      { heading: 'Coordination Activity', placeholder: 'Describe the coordination activity (calls, faxes, referrals)...' },
      { heading: 'Providers Involved', placeholder: 'List all providers involved in this coordination...', autoPopulateField: 'pcp' },
      { heading: 'Outcome', placeholder: 'Document the outcome of the coordination effort...' },
      { heading: 'Follow-Up Required', placeholder: 'Describe any follow-up actions needed...' },
    ],
  },
  {
    id: 'transition',
    name: 'Transition of Care',
    category: 'Transition',
    icon: 'arrow-right-left',
    sections: [
      { heading: 'Discharge Summary', placeholder: 'Summarize the discharge details (facility, date, reason)...', autoPopulateField: 'recentVisits' },
      { heading: 'Medication Reconciliation', placeholder: 'Document medication changes and reconciliation status...', autoPopulateField: 'medications' },
      { heading: 'Follow-Up Plan', placeholder: 'Document PCP follow-up, specialist visits, and home health orders...' },
      { heading: 'Patient/Caregiver Education', placeholder: 'Document education provided and patient understanding...' },
    ],
  },
  {
    id: 'crisis',
    name: 'Crisis Intervention',
    category: 'Crisis',
    icon: 'alert-triangle',
    sections: [
      { heading: 'Presenting Issue', placeholder: 'Describe the crisis situation and triggering event...' },
      { heading: 'Risk Assessment', placeholder: 'Document risk level, safety concerns, and protective factors...' },
      { heading: 'Intervention', placeholder: 'Describe the intervention provided...' },
      { heading: 'Disposition', placeholder: 'Document the outcome and disposition plan (e.g., safety plan, referral, ED)...' },
    ],
  },
  {
    id: 'discharge',
    name: 'CM Discharge',
    category: 'Discharge',
    icon: 'log-out',
    sections: [
      { heading: 'Discharge Reason', placeholder: 'Document the reason for discharge from care management...' },
      { heading: 'Goals Met', placeholder: 'Summarize which care plan goals were achieved...' },
      { heading: 'Ongoing Needs', placeholder: 'Document any ongoing clinical or social needs...' },
      { heading: 'Referrals / Handoff', placeholder: 'Document any referrals or handoff to other providers...' },
    ],
  },
];
