// Home screen: this month's key figures and the families that need attention.
import { LoadStatus } from '../components/LoadStatus';
import { MetricCard } from '../components/MetricCard';
import { UrgentAttentionList } from '../components/UrgentAttentionList';
import { useApi } from '../hooks/useApi';
import { api } from '../services/apiClient';
import { getAttentions, getMetrics } from '../utils/dashboard';
import { getCurrentPeriod } from '../utils/people';

const loadDashboard = () => Promise.all([api.listPartnerships(getCurrentPeriod()), api.listFamilies()]);

export function DashboardView() {
  const { data, failed, retry } = useApi(loadDashboard);

  return (
    <div className="animate-in fade-in duration-300 pb-12">
      {/* Header Section */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-[#595959] tracking-wider uppercase">General Summary</p>
        <h2 className="text-2xl font-serif font-bold text-[#002B49] mt-0.5">Good morning, Daniel</h2>
      </div>

      {data ? (
        <>
          {/* 2x2 Grid for Metrics */}
          <div className="grid grid-cols-2 gap-3">
            {getMetrics(...data).map((metric) => (
              <MetricCard key={metric.id} metric={metric} />
            ))}
          </div>
          <UrgentAttentionList attentions={getAttentions(...data)} />
        </>
      ) : (
        <LoadStatus failed={failed} onRetry={retry} />
      )}
    </div>
  );
}
