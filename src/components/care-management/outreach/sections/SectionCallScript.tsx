import { useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { getFullName } from '@/config/cmPatients';
import type { CallState } from '../OutreachDetail';

interface Props {
  patient: CMDemoPatient;
  callState: CallState;
}

interface ScriptBlock {
  id: string;
  label: string;
  accent: string;
  content: (patient: CMDemoPatient, coordinatorName?: string) => string;
  required: boolean;
}

function getOrganizationName(patient: CMDemoPatient): string {
  const payer = patient.demographics.payer.toLowerCase();
  if (payer.includes('medicaid') || payer.includes('masshealth')) return 'Teton Health Plan - Medicaid';
  if (payer.includes('medicare')) return 'Tri-City Health Plan - Medicare';
  if (payer.includes('commercial')) return 'Alpine Health Plan';
  return 'your health plan';
}

const SCRIPT_BLOCKS: ScriptBlock[] = [
  {
    id: 'greeting',
    label: '1 — Opening & Identification',
    accent: COLORS.primary,
    required: true,
    content: (p) => `"Hello, may I please speak with ${getFullName(p)}?

[If answered by someone else]: "Thank you, this is [Your Name] calling from ${getOrganizationName(p)} Care Management. I'm calling for ${getFullName(p)} regarding their health benefits. Is ${p.demographics.firstName} available?"

[When member is on the line]: "Hello ${p.demographics.firstName}, my name is [Your Name] and I'm a Care Coordinator with ${getOrganizationName(p)}. I'm calling because we have a care management program designed to help our members with complex health needs — and we noticed you may benefit from some additional support.

Do you have about 10–15 minutes to speak with me today?"

${p.demographics.interpreterNeeded ? `[INTERPRETER NEEDED — ${p.demographics.language}]: Before proceeding, connect interpreter service. State: "I'm going to connect a ${p.demographics.language} interpreter to assist us."` : ''}`,
  },
  {
    id: 'purpose',
    label: '2 — Purpose of Call',
    accent: COLORS.navy,
    required: true,
    content: (p) => `"The reason I'm reaching out today is ${
      p.outreachContext.outreachType === 'Post-Discharge TCC'
        ? `to follow up on your recent hospital stay. Our records show you were recently discharged from the hospital${p.riskProfile.lastDischarge ? ` on ${p.riskProfile.lastDischarge}` : ''}. We want to make sure you're doing well and that you have everything you need to stay healthy at home.`
        : `because as a member of our ${p.riskProfile.tier} care management program, we check in with you regularly to make sure your healthcare needs are being met.`
    }

As your care coordinator, my role is to:
• Help you navigate your health care
• Connect you with resources and support
• Coordinate between your doctors and specialists
• Make sure you're getting the right care at the right time

Is this something you'd be interested in learning more about?"`,
  },
  {
    id: 'safety',
    label: '3 — Safety Check',
    accent: COLORS.rose,
    required: true,
    content: (p) => `"Before we get started, I'd like to make sure you're safe. Can I ask you a few quick questions?

Are you at home right now, or somewhere safe?

${p.outreachContext.outreachType === 'Post-Discharge TCC' ? `How have you been feeling since you came home from the hospital? Any new symptoms or concerns?

Have you experienced any of the following warning signs: [list condition-specific warning signs for ${p.conditions.filter(c => c.status === 'Active').slice(0, 2).map(c => c.description).join(', ')}]?` : ''}

Are you having any urgent health issues right now that need immediate attention?"

[IF EMERGENCY]: Stop script immediately — call 911 or advise member to go to nearest ER.`,
  },
  {
    id: 'medication',
    label: '4 — Medication Review',
    accent: COLORS.amber,
    required: true,
    content: (p) => {
      const nonAdherent = p.medications.filter(m => !m.adherent);
      return `"I'd like to review your medications with you to make sure everything is going smoothly.

Our records show you're prescribed the following medications:
${p.medications.slice(0, 5).map(m => `• ${m.name} (${m.dose}, ${m.frequency})`).join('\n')}${p.medications.length > 5 ? `\n• ...and ${p.medications.length - 5} more` : ''}

${nonAdherent.length > 0 ? `I noticed you may have had some challenges with:
${nonAdherent.map(m => `• ${m.name}${m.barriers ? ` — ${m.barriers}` : ''}`).join('\n')}

Can you tell me more about any difficulties you've been having with your medications? Are there any issues with cost, side effects, or remembering to take them?"` : `Are you taking all of your medications as prescribed? Are there any you've been having trouble with?`}

[DOCUMENT any barriers, changes, or concerns]"`;
    },
  },
  {
    id: 'followup',
    label: '5 — Follow-up Appointments',
    accent: COLORS.emerald,
    required: true,
    content: (p) => `"Let's talk about your upcoming appointments.

${p.outreachContext.outreachType === 'Post-Discharge TCC' ? `After a hospital stay, it's very important to see your primary care doctor within the next few days. Have you been able to schedule a follow-up appointment with Dr. ${p.demographics.pcp.split(' ')[1] ?? 'your doctor'}?

[PCP phone]: ${p.demographics.pcpPhone}` : ''}

Do you have any upcoming specialist appointments?

Are there any appointments you need help scheduling?

[OFFER]: "I can help you schedule appointments or provide you with the phone numbers you need. I can also arrange transportation if you have difficulty getting to your appointments."`,
  },
  {
    id: 'careplan',
    label: '6 — Care Plan Goals Review',
    accent: '#2563EB',
    required: false,
    content: (p) => `"I'd like to talk with you about your health goals.

[Read or reference member-stated goals]: "${p.memberStatedGoals}"

That sounds very meaningful. Can you tell me what has been most helpful in working toward this goal?

What has been most challenging?

${p.barriersSelected.length > 0 ? `I noticed some potential barriers: ${p.barriersSelected.join(', ')}. Let's talk about what resources might help.` : ''}

Together, we can create a plan that works for you. What would feel like the most important first step?"`,
  },
  {
    id: 'closing',
    label: '7 — Closing & Next Steps',
    accent: COLORS.navy,
    required: true,
    content: (p) => `"We've covered a lot of ground today — thank you for your time and for being so open with me.

Here's what we discussed and what happens next:
[SUMMARIZE key points from today's call]

Your next follow-up with me will be: [Document date]

You can reach me at: [Your direct number]
If you have a healthcare emergency, please call 911.
If you have questions about your benefits, call member services at 1-800-XXX-XXXX.

Before I let you go — do you have any questions for me?

Is there anything else I can help you with today?

${p.demographics.interpreterNeeded ? `[THROUGH INTERPRETER]: Express same closing in ${p.demographics.language} if possible.` : ''}

Thank you so much, ${p.demographics.firstName}. Take care and we'll talk again soon. Goodbye."`,
  },
];

export function SectionCallScript({ patient, callState }: Props) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ greeting: true });
  const [copied, setCopied] = useState<string | null>(null);
  const [coordinatorName] = useState('Care Coordinator');

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div>
      {/* Script instructions */}
      <div style={{
        background: '#eff6ff', border: `1px solid #bfdbfe`, borderRadius: 8,
        padding: '12px 16px', marginBottom: 16,
        fontSize: 12, color: '#1e40af', fontFamily: FONTS.body,
      }}>
        <strong>Script Guide:</strong> Use these evidence-based talking points during the call. Click any section to expand. Text shown in <em>[brackets]</em> indicates instructions — do not read aloud.
        {callState === 'idle' && ' · Start the call in Section 1 before using the script.'}
        {callState === 'active' && ' · Call is LIVE. Use these guides in real time.'}
      </div>

      {/* Script blocks */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {SCRIPT_BLOCKS.map(block => {
          const isOpen = !!expanded[block.id];
          const text = block.content(patient, coordinatorName);

          return (
            <div
              key={block.id}
              style={{
                background: COLORS.white, border: `1px solid ${COLORS.border}`,
                borderLeft: `4px solid ${block.accent}`,
                borderRadius: 10, overflow: 'hidden',
              }}
            >
              {/* Header */}
              <button
                onClick={() => toggleExpand(block.id)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 14px', background: 'transparent', border: 'none',
                  cursor: 'pointer', textAlign: 'left',
                }}
              >
                {isOpen
                  ? <ChevronDown style={{ width: 16, height: 16, color: COLORS.slateLight, flexShrink: 0 }} />
                  : <ChevronRight style={{ width: 16, height: 16, color: COLORS.slateLight, flexShrink: 0 }} />
                }
                <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, flex: 1 }}>
                  {block.label}
                </span>
                {block.required && (
                  <span style={{ padding: '1px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700, background: '#fde0dc', color: COLORS.rose }}>
                    REQUIRED
                  </span>
                )}
                <button
                  onClick={e => { e.stopPropagation(); handleCopy(block.id, text); }}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px',
                    borderRadius: 6, border: `1px solid ${COLORS.border}`, background: COLORS.white,
                    color: copied === block.id ? COLORS.emerald : COLORS.slateLight,
                    fontSize: 11, cursor: 'pointer', fontFamily: FONTS.body, fontWeight: 600,
                  }}
                >
                  {copied === block.id ? <><Check style={{ width: 12, height: 12 }} /> Copied</> : <><Copy style={{ width: 12, height: 12 }} /> Copy</>}
                </button>
              </button>

              {/* Content */}
              {isOpen && (
                <div style={{ padding: '0 14px 14px 40px' }}>
                  <pre style={{
                    fontSize: 12, fontFamily: FONTS.body, color: COLORS.slate, lineHeight: 1.7,
                    whiteSpace: 'pre-wrap', margin: 0,
                    background: '#F8F9FC', padding: '12px 14px', borderRadius: 8,
                    border: `1px solid ${COLORS.border}`,
                  }}>
                    {text}
                  </pre>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
