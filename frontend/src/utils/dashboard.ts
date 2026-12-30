// Works out the dashboard figures from the saved partnerships and families.
import type { Metric } from '../components/MetricCard';
import type { UrgentAttention } from '../components/UrgentAttentionList';
import { zones } from '../data/zones';
import type { Family, Partnership } from '../services/apiClient';

const getActive = (partnerships: Partnership[]) => partnerships.filter(({ active }) => active);

export function getMetrics(partnerships: Partnership[], families: Family[]): Metric[] {
  const active = getActive(partnerships);
  const assigned = active.flatMap((partnership) => partnership.families);
  const coveredZones = new Set(active.map(({ zoneId }) => zoneId));
  return [
    { id: 'partnerships', title: 'Compañerismos Activos', value: active.length, total: partnerships.length },
    { id: 'families', title: 'Familias Asignadas', value: assigned.length, total: families.length },
    {
      id: 'unvisited',
      title: 'Familias sin Visitar',
      value: assigned.filter(({ visit }) => !visit?.visitedAt).length,
      total: assigned.length,
    },
    { id: 'zones', title: 'Zonas', value: zones.filter(({ id }) => coveredZones.has(id)).length, total: zones.length },
  ];
}

/** Lists families flagged as urgent, then assigned families without a visit this month. */
export function getAttentions(partnerships: Partnership[], families: Family[]): UrgentAttention[] {
  const visited = new Set(
    getActive(partnerships)
      .flatMap((partnership) => partnership.families)
      .filter(({ visit }) => visit?.visitedAt)
      .map(({ id }) => id),
  );
  const describe = ({ id, familyName, photoUrl, partnershipId }: Family) => ({
    id,
    familyName,
    photoUrl,
    // Without a partnership there is no report to open, so go where one can be assigned.
    link: partnershipId ? `/partnership/${partnershipId}` : `/directory/edit/${id}`,
  });
  const urgent = families.filter(({ urgentReason }) => urgentReason);
  const pending = families.filter(
    ({ id, urgentReason, partnershipId }) => !urgentReason && partnershipId && !visited.has(id),
  );
  return [
    ...urgent.map((family) => ({ ...describe(family), reason: family.urgentReason!, severity: 'high' as const })),
    ...pending.map((family) => ({
      ...describe(family),
      reason: 'Sin visita registrada este mes',
      severity: 'pending' as const,
    })),
  ];
}
