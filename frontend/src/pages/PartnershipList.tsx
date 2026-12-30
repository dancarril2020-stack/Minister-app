// List of active partnerships with their progress this month, with search and zone filter.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookUser, Filter, ChevronRight, Search, Users } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { LoadStatus } from '../components/LoadStatus';
import { getZone } from '../data/zones';
import { useApi } from '../hooks/useApi';
import { api } from '../services/apiClient';
import { getCurrentPeriod, getPairName, toSearchable } from '../utils/people';

const loadPartnerships = () => api.listPartnerships(getCurrentPeriod());

export function PartnershipList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterZone, setFilterZone] = useState<string>('All');
  const navigate = useNavigate();

  const { data, failed, retry } = useApi(loadPartnerships);
  if (!data) return <LoadStatus failed={failed} onRetry={retry} />;

  const active = data.filter((partnership) => partnership.active);
  const zones = ['All', ...new Set(active.map(({ zoneId }) => zoneId))];
  const search = toSearchable(searchQuery);
  const filtered = active.filter(
    ({ companions, families, zoneId }) =>
      (filterZone === 'All' || zoneId === filterZone) &&
      [...companions.map(({ name }) => name), ...families.map(({ familyName }) => familyName)].some((name) =>
        toSearchable(name).includes(search),
      ),
  );

  return (
    <div className="animate-in fade-in duration-300 pb-24">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#002B49]">Compañerismos</h2>
          <p className="text-xs text-[#595959] mt-0.5">Track companion assignments and visit progress</p>
        </div>
        <button
          onClick={() => navigate('/directory')}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white border border-[#E5E5E0] text-[#8B1C4B] hover:bg-[#EAE9E0] shadow-sm transition-colors"
        >
          <BookUser size={14} />
          Directorio
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mb-3">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#595959]" />
        <input 
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by companion or family..."
          className="w-full bg-white border border-[#E5E5E0] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#002B49] placeholder-[#595959]/70 focus:outline-none focus:border-[#002B49] shadow-sm transition-all"
        />
      </div>

      {/* Zone Filters & Formación */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4 w-full pb-1">
        <Filter size={16} className="text-[#595959] shrink-0" />
        {zones.map(zone => (
          <button
            key={zone}
            onClick={() => setFilterZone(zone)}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition-all shrink-0 ${
              filterZone === zone 
                ? 'bg-[#002B49] text-white shadow-sm' 
                : 'bg-white border border-[#E5E5E0] text-[#595959] hover:bg-[#EAE9E0] hover:text-[#002B49]'
            }`}
          >
            {zone === 'All' ? 'All' : getZone(zone).name}
          </button>
        ))}
        
        <button 
          onClick={() => navigate('/formation')}
          className="shrink-0 flex items-center px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all bg-[#8B1C4B] text-white hover:bg-[#8B1C4B]/90 shadow-sm ml-auto"
        >
          Formación
        </button>
      </div>

      {/* Partnerships Cards */}
      <div className="flex flex-col gap-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-8 text-center text-[#595959]">
            <Users size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">No partnerships found matching your criteria.</p>
          </div>
        ) : (
          filtered.map(p => (
            <div 
              key={p.id} 
              onClick={() => navigate(`/partnership/${p.id}`)}
              className="bg-white border border-[#E5E5E0] rounded-2xl p-4 cursor-pointer hover:border-[#8B1C4B]/50 hover:shadow transition-all group"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex -space-x-2">
                    {p.companions.map((c) => (
                      <Avatar
                        key={c.id}
                        name={c.name}
                        photoUrl={c.photoUrl}
                        className="w-8 h-8 text-xs border-2 border-white bg-[#EAE9E0] text-[#002B49]"
                      />
                    ))}
                  </div>
                  <h3 className="font-serif font-bold text-[15px] leading-tight text-[#002B49] group-hover:text-[#8B1C4B] transition-colors">
                    {getPairName(p)}
                  </h3>
                </div>
                <ChevronRight size={18} className="text-[#595959] group-hover:text-[#8B1C4B] group-hover:translate-x-0.5 transition-all mt-1" />
              </div>
              
              <div className="flex items-center justify-between gap-2 text-xs text-[#595959] mb-3">
                <span>Assigned: <strong className="text-[#002B49] font-medium">{p.families.map(f => f.familyName).join(', ') || 'None'}</strong></span>
                <span className={`shrink-0 px-2 py-0.5 rounded-full font-bold border ${getZone(p.zoneId).tag} text-[10px] uppercase tracking-wide`}>
                  Zona {getZone(p.zoneId).name}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-full bg-[#EAE9E0] rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-[#002B49] h-full rounded-full transition-all duration-500"
                    style={{ width: `${p.progress}%` }}
                  ></div>
                </div>
                <span className="text-xs font-bold w-9 text-right text-[#002B49]">
                  {p.progress}%
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
