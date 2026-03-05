import { useCallback } from 'react';
import type { DrillQueryContext } from '@/types';

export interface DrillableCardMeta {
  metricId: string;
  title: string;
  destinationRoute: string;
  queryContext: DrillQueryContext;
}

interface DrillableCardProps {
  metricId: string;
  title: string;
  destinationRoute: string;
  queryContext: DrillQueryContext;
  onDrill: (meta: DrillableCardMeta) => void;
  children: (controls: {
    onClick: () => void;
    dataTestId: string;
    destinationRoute: string;
  }) => React.ReactNode;
}

export default function DrillableCard({
  metricId,
  title,
  destinationRoute,
  queryContext,
  onDrill,
  children,
}: DrillableCardProps) {
  const handleDrill = useCallback(() => {
    onDrill({
      metricId,
      title,
      destinationRoute,
      queryContext,
    });
  }, [destinationRoute, metricId, onDrill, queryContext, title]);

  return children({
    onClick: handleDrill,
    dataTestId: `dashboard-card-${metricId}`,
    destinationRoute,
  });
}
