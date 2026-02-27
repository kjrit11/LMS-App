import type { ScheduleItem } from '@/types';
import { ALL_CM_DATA } from '@/config/careManagementData';

/** Generate a mock daily schedule for the care coordinator */
export function generateDailySchedule(): ScheduleItem[] {
  const items: ScheduleItem[] = [];
  const times = ['8:00 AM', '8:30 AM', '9:15 AM', '10:00 AM', '10:45 AM', '11:30 AM', '1:00 PM', '1:45 PM', '2:30 PM', '3:15 PM'];
  const taskTypes = [
    'Follow-up call', 'Assessment administration', 'Care plan review',
    'Team huddle', 'Documentation time', 'Transition follow-up',
    'Referral coordination', 'Outreach call', 'Medication review', 'New intake',
  ];

  const patients = ALL_CM_DATA.slice(0, 10);

  times.forEach((time, i) => {
    const p = patients[i % patients.length];
    const isTeamHuddle = i === 3; // 10:00 AM slot
    items.push({
      id: `sched-${i}`,
      time,
      patientId: isTeamHuddle ? '' : p.patient.id,
      patientName: isTeamHuddle ? 'Team' : `${p.patient.firstName} ${p.patient.lastName}`,
      taskType: isTeamHuddle ? 'Team huddle' : taskTypes[i % taskTypes.length],
      duration: isTeamHuddle ? 30 : 15 + (i % 3) * 15,
      completed: i < 2, // First 2 items already done
    });
  });

  return items;
}
