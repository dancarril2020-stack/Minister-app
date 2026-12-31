// Screen 06: directory of ministrants and families, with search, zone filter and sorting.
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownAZ, ArrowDownZA, ChevronRight, Plus, Search } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { LoadStatus } from '../components/LoadStatus';
import { getZone, zones } from '../data/zones';
import { useApi } from '../hooks/useApi';
import { api } from '../services/apiClient';
import { toSearchable } from '../utils/people';

const loadDirectory = async () => {
  const [members, families] = await Promise.all([api.listMembers(), api.listFamilies()]);
  return {
    members: members.map(({ id, name, photoUrl, zoneId, partnershipId }) => ({
      id,
      name,
      photoUrl,
      zoneId,
      status: partnershipId ? 'Compañerismo' : 'Sin compañerismo',
      link: `/directory/members/edit/${id}`,
    })),
    families: families.map(({ id, familyName, photoUrl, zoneId, partnershipId }) => ({
      id,
      name: familyName,
      photoUrl,
      zoneId,
      status: partnershipId ? 'Asignada' : 'Sin asignar',
      link: `/directory/edit/${id}`,
    })),
  };
};

const tabs = [
  { id: 'members', label: 'Ministrantes', singular: 'ministrante', newLink: '/directory/members/new', newLabel: 'Añadir ministrante' },
  { id: 'families', label: 'Familias', singular: 'familia', newLink: '/directory/new', newLabel: 'Añadir familia' },
] as const;

export function DirectoryView() {
  // The tab lives in the address, so coming back from a form returns to the same list.
  const [params, setParams] = useSearchParams();
  const tab = tabs.find(({ id }) => id === params.get('tab')) ?? tabs[0];
  const [searchQuery, setSearchQuery] = useState('');
  const [zoneId, setZoneId] = useState<string>();
  const [descending, setDescending] = useState(false);
  const { data, failed, retry } = useApi(loadDirectory);

  const search = toSearchable(searchQuery);
  const records = (data?.[tab.id] ?? []).filter(
    (record) => (!zoneId || record.zoneId === zoneId) && toSearchable(record.name).includes(search),
  );
  // The API already sorts A-Z.
  if (descending) records.reverse();

  return (
    <div className="animate-in fade-in duration-300 pb-12 pt-2">
      <p className="text-[10px] font-bold text-[#8B1C4B] uppercase tracking-widest mb-1">Gestión</p>
      <h2 className="text-3xl font-serif font-bold text-[#002B49] mb-4">Directorio</h2>

      {/* Ministrants or families */}
      <div role="tablist" className="flex bg-[#EAE9E0] rounded-full p-1 mb-4">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            aria-selected={id === tab.id}
            onClick={() => setParams({ tab: id }, { replace: true })}
            className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${
              id === tab.id ? 'bg-white text-[#8B1C4B] shadow-sm' : 'text-[#595959]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="relative mb-3">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#595959]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Buscar por nombre..."
          aria-label="Buscar por nombre"
          className="w-full bg-white border border-[#E5E5E0] rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-[#002B49] shadow-sm"
        />
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {[{ id: undefined, name: 'Todas' }, ...zones].map(({ id, name }) => (
          <button
            key={name}
            aria-pressed={zoneId === id}
            onClick={() => setZoneId(id)}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              zoneId === id ? 'bg-[#002B49] text-white shadow-sm' : 'bg-white border border-[#E5E5E0] text-[#595959]'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {data ? (
        <>
          <div className="flex items-center justify-between mb-2 px-1 text-sm font-semibold text-[#595959]">
            <span>
              {records.length} {records.length === 1 ? tab.singular : tab.label.toLowerCase()}
            </span>
            <button
              onClick={() => setDescending(!descending)}
              aria-label={descending ? 'Ordenar de la A a la Z' : 'Ordenar de la Z a la A'}
              className="flex items-center gap-1.5"
            >
              {descending ? 'Z–A' : 'A–Z'}
              {descending ? (
                <ArrowDownZA size={16} className="text-[#8B1C4B]" />
              ) : (
                <ArrowDownAZ size={16} className="text-[#8B1C4B]" />
              )}
            </button>
          </div>
          {records.length > 0 ? (
            <ul className="bg-white rounded-3xl shadow-sm divide-y divide-[#E5E5E0] overflow-hidden">
              {records.map((record) => (
                <li key={record.id}>
                  <Link to={record.link} className="flex items-center gap-3 p-4 hover:bg-[#F3F2EB]/50 transition-colors">
                    <Avatar name={record.name} photoUrl={record.photoUrl} />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-[#002B49] truncate">{record.name}</h3>
                      <p className="text-xs text-[#595959] mt-0.5">
                        {record.status}
                        {record.zoneId && ` · Zona ${getZone(record.zoneId).name}`}
                      </p>
                    </div>
                    {record.zoneId && <span className={`w-2.5 h-2.5 rounded-full ${getZone(record.zoneId).dot}`} />}
                    <ChevronRight size={18} className="text-[#8B1C4B]" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="card-panel text-center text-sm text-[#595959]">No hay resultados.</p>
          )}
        </>
      ) : (
        <LoadStatus failed={failed} onRetry={retry} />
      )}

      {/* Add button, kept inside the centered mobile column on wide screens */}
      <div className="fixed bottom-24 inset-x-0 max-w-md mx-auto px-4 flex justify-end pointer-events-none z-40">
        <Link
          to={tab.newLink}
          aria-label={tab.newLabel}
          className="pointer-events-auto w-14 h-14 rounded-full bg-[#8B1C4B] hover:bg-[#72153d] text-white shadow-lg flex items-center justify-center transition-colors"
        >
          <Plus size={26} />
        </Link>
      </div>
    </div>
  );
}
