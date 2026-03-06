import { useMemo } from 'react';
import { Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import { COLORS, FONTS } from '@/config/tokens';
import { getScoringBand, getInstrument } from '@/config/assessmentInstruments';
import CMTimeline from '@/components/care-management/shared/CMTimeline';
import type { TimelineEntry } from '@/components/care-management/shared/CMTimeline';
import type { AssessmentResponse, CMAssessment } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   ASSESSMENT SCORE TIMELINE — score trends + history
   ═══════════════════════════════════════════════════════════════ */

interface Props {
  responses: AssessmentResponse[];
  assessments: CMAssessment[];
}

interface InstrumentGroup {
  instrumentId: string;
  instrumentName: string;
  responses: AssessmentResponse[];
  latestScore: number;
  latestSeverity: string;
  latestColor: string;
  latestLabel: string;
  trend: 'up' | 'down' | 'flat';
  sparklineData: { date: string; score: number }[];
}

export default function AssessmentScoreTimeline({ responses, assessments }: Props) {
  /* ---------- group responses by instrument ---------- */
  const groups: InstrumentGroup[] = useMemo(() => {
    const map = new Map<string, AssessmentResponse[]>();
    for (const r of responses) {
      const list = map.get(r.instrumentId) || [];
      list.push(r);
      map.set(r.instrumentId, list);
    }

    const result: InstrumentGroup[] = [];
    for (const [instrumentId, resps] of map.entries()) {
      const sorted = [...resps].sort(
        (a, b) => new Date(a.completedDate).getTime() - new Date(b.completedDate).getTime(),
      );
      const latest = sorted[sorted.length - 1];
      const instr = getInstrument(instrumentId);
      if (!instr) continue;

      const band = getScoringBand(instr, latest.totalScore);

      let trend: 'up' | 'down' | 'flat' = 'flat';
      if (sorted.length >= 2) {
        const prev = sorted[sorted.length - 2].totalScore;
        if (latest.totalScore > prev) trend = 'up';
        else if (latest.totalScore < prev) trend = 'down';
      }

      result.push({
        instrumentId,
        instrumentName: latest.instrumentName,
        responses: sorted,
        latestScore: latest.totalScore,
        latestSeverity: band.severity,
        latestColor: band.color,
        latestLabel: band.label,
        trend,
        sparklineData: sorted.map(r => ({ date: r.completedDate, score: r.totalScore })),
      });
    }
    return result;
  }, [responses]);

  /* ---------- timeline entries from completed assessments ---------- */
  const timelineEntries: TimelineEntry[] = useMemo(() => {
    const completed = assessments.filter(a => a.status === 'Completed' && a.completedDate);
    return completed
      .sort((a, b) => new Date(b.completedDate).getTime() - new Date(a.completedDate).getTime())
      .map(a => ({
        id: a.id,
        date: a.completedDate,
        title: a.name,
        subtitle: a.administeredBy ? `Administered by ${a.administeredBy}` : undefined,
        icon: Activity,
        color: a.riskResult === 'HIGH' ? '#e85d4a' : a.riskResult === 'MEDIUM' ? '#f0a530' : '#0a8a7a',
        badge: a.score ? (
          <span style={{
            padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, fontFamily: FONTS.body,
            background: a.riskResult === 'HIGH' ? '#fde0dc' : a.riskResult === 'MEDIUM' ? '#fdf0cc' : '#d0f0ed',
            color: a.riskResult === 'HIGH' ? '#c43a2e' : a.riskResult === 'MEDIUM' ? '#c08a20' : '#086e62',
          }}>
            Score: {a.score}
          </span>
        ) : undefined,
      }));
  }, [assessments]);

  if (groups.length === 0 && timelineEntries.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 24, color: COLORS.slateLight, fontSize: 12, fontFamily: FONTS.body }}>
        No assessment history available.
      </div>
    );
  }

  return (
    <div style={{ fontFamily: FONTS.body }}>
      {/* ── Score Trend Cards ── */}
      {groups.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{
            fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase',
            letterSpacing: '0.4px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5,
          }}>
            <TrendingUp style={{ width: 12, height: 12 }} /> Score Trends
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
            {groups.map(g => {
              const TrendIcon = g.trend === 'up' ? TrendingUp : g.trend === 'down' ? TrendingDown : Minus;
              return (
                <div key={g.instrumentId} style={{
                  background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
                  padding: '12px 14px', overflow: 'hidden',
                }}>
                  {/* Header row */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
                        {g.instrumentName}
                      </div>
                      <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 1 }}>
                        {g.responses.length} assessment{g.responses.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 20, fontWeight: 800, color: g.latestColor, fontFamily: FONTS.head, lineHeight: 1 }}>
                        {g.latestScore}
                      </span>
                      <TrendIcon style={{ width: 14, height: 14, color: g.latestColor }} />
                    </div>
                  </div>

                  {/* Severity badge */}
                  <div style={{
                    display: 'inline-flex', padding: '2px 10px', borderRadius: 20,
                    background: g.latestColor + '18', color: g.latestColor,
                    fontSize: 11, fontWeight: 700, marginBottom: 8,
                  }}>
                    {g.latestLabel}
                  </div>

                  {/* Sparkline */}
                  {g.sparklineData.length >= 2 && (
                    <div style={{ height: 36, marginTop: 4 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={g.sparklineData}>
                          <YAxis domain={['dataMin - 1', 'dataMax + 1']} hide />
                          <Tooltip
                            contentStyle={{
                              background: COLORS.navy, border: 'none', borderRadius: 6,
                              padding: '4px 10px', fontSize: 11, color: COLORS.white,
                              fontFamily: FONTS.body,
                            }}
                            formatter={(value: number) => [value, 'Score']}
                            labelFormatter={(label: string) => label}
                          />
                          <Line
                            type="monotone"
                            dataKey="score"
                            stroke={g.latestColor}
                            strokeWidth={2}
                            dot={{ r: 3, fill: g.latestColor, stroke: COLORS.white, strokeWidth: 1 }}
                            activeDot={{ r: 4, fill: g.latestColor, stroke: COLORS.white, strokeWidth: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Assessment History Timeline ── */}
      {timelineEntries.length > 0 && (
        <div>
          <div style={{
            fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase',
            letterSpacing: '0.4px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5,
          }}>
            <Activity style={{ width: 12, height: 12 }} /> Assessment History
          </div>
          <CMTimeline entries={timelineEntries} />
        </div>
      )}
    </div>
  );
}
