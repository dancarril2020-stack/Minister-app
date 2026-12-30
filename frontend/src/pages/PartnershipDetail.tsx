// One partnership: its families, and this month's visit, checklist and notes for each of them.
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckSquare, Square, Save, MapPin, BookOpen, HandHeart, Home, Building2, ChevronDown, ChevronUp } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { LoadStatus } from '../components/LoadStatus';
import { getZone } from '../data/zones';
import { useApi } from '../hooks/useApi';
import { api, type Checklist, type Partnership, type Period, type VisitInput } from '../services/apiClient';
import { getCurrentPeriod } from '../utils/people';

type Report = Pick<VisitInput, 'checklist' | 'notes' | 'visitedAt'>;

const emptyReport: Report = {
  checklist: { scriptureReading: false, prayer: false, homeEvening: false, templeAttendance: false },
  notes: '',
  visitedAt: null,
};

// Keeps the month with the data, so a report opened on the 31st is not saved into the next month.
const loadPartnerships = async () => {
  const period = getCurrentPeriod();
  return { period, partnerships: await api.listPartnerships(period) };
};

export function PartnershipDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, failed, retry } = useApi(loadPartnerships);
  if (!data) return <LoadStatus failed={failed} onRetry={retry} />;

  const partnership = data.partnerships.find((item) => item.id === id);
  if (!partnership) return <p className="p-8 text-center text-[#595959]">Este compañerismo no existe.</p>;
  return <PartnershipReport key={id} partnership={partnership} period={data.period} />;
}

function PartnershipReport({ partnership, period }: { partnership: Partnership; period: Period }) {
  const navigate = useNavigate();
  // Unsaved reports by family id. Families without changes are not here.
  const [edits, setEdits] = useState<Record<string, Report>>({});
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const [expandedFamilies, setExpandedFamilies] = useState<Record<string, boolean>>({});

  const hasChanges = Object.keys(edits).length > 0;
  const families = partnership.families.map((family) => ({
    ...family,
    report: edits[family.id] ?? family.visit ?? emptyReport,
  }));
  const visitedCount = families.filter(({ report }) => report.visitedAt).length;
  const progress = families.length > 0 ? Math.round((visitedCount / families.length) * 100) : 0;

  useEffect(() => {
    if (!hasChanges) return;
    const timer = setTimeout(() => {
      document.getElementById('save-report-btn')?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 300);
    return () => clearTimeout(timer);
  }, [hasChanges]);

  // Shows the confirmation for a moment before going back to the list.
  useEffect(() => {
    if (saveState !== 'saved') return;
    const timer = setTimeout(() => navigate('/menu'), 1500);
    return () => clearTimeout(timer);
  }, [saveState, navigate]);

  const toggleFamilyExpand = (familyId: string) => {
    if (!expandedFamilies[familyId]) {
      setTimeout(() => {
        document.getElementById(`family-${familyId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    }
    setExpandedFamilies((prev) => ({ ...prev, [familyId]: !prev[familyId] }));
  };

  const editReport = (familyId: string, change: (report: Report) => Partial<Report>) => {
    const { report } = families.find((family) => family.id === familyId)!;
    // Copies only the report, because the saved visit has more fields than the API accepts.
    const { checklist, notes, visitedAt } = report;
    setEdits((prev) => ({ ...prev, [familyId]: { checklist, notes, visitedAt, ...change(report) } }));
  };

  const toggleChecklist = (familyId: string, item: keyof Checklist) =>
    editReport(familyId, ({ checklist }) => ({ checklist: { ...checklist, [item]: !checklist[item] } }));

  const toggleVisit = (event: React.MouseEvent, familyId: string) => {
    // The button is inside the header that expands the card.
    event.stopPropagation();
    editReport(familyId, ({ visitedAt }) => ({ visitedAt: visitedAt ? null : new Date().toISOString() }));
  };

  const saveReport = async () => {
    setSaveState('saving');
    try {
      await Promise.all(
        Object.entries(edits).map(([familyId, report]) =>
          api.saveVisit({ partnershipId: partnership.id, familyId, ...period, ...report }),
        ),
      );
      setSaveState('saved');
    } catch {
      // The edits stay on screen. Saving again is safe because it replaces the same reports.
      setSaveState('failed');
    }
  };

  const checklistMeta = [
    { key: 'scriptureReading' as const, label: 'Lectura de Escrituras', icon: BookOpen },
    { key: 'prayer' as const, label: 'Oración', icon: HandHeart },
    { key: 'homeEvening' as const, label: 'Noche de Hogar', icon: Home },
    { key: 'templeAttendance' as const, label: 'Asistencia al Templo', icon: Building2 },
  ];

  return (
    <div className="animate-in fade-in duration-300 px-4">
      {/* Header Area */}
      <div className="mb-6 pt-2">
        <p className="text-[10px] font-bold text-[#8B1C4B] uppercase tracking-widest mb-1">Zona {getZone(partnership.zoneId).name}</p>
        <h2 className="text-3xl font-serif font-bold text-[#002B49] mb-4">Compañerismo</h2>
        
        {/* Companionship Card */}
        <div className="bg-white rounded-3xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
              {partnership.companions.map((c, i) => {
                // Alternating colors for avatar background
                const bgColor = i % 2 === 0 ? 'bg-[#E5E9EC]' : 'bg-[#F2E5E8]';
                const textColor = i % 2 === 0 ? 'text-[#002B49]' : 'text-[#8B1C4B]';
                return (
                  <Avatar
                    key={c.id}
                    name={c.name}
                    photoUrl={c.photoUrl}
                    className={`w-12 h-12 border-2 border-white text-sm shadow-sm ${bgColor} ${textColor}`}
                  />
                );
              })}
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-[#002B49] leading-tight">
                {partnership.companions.map(c => c.name.split(' ')[0]).join(' & ')}
              </h3>
              <p className="text-xs text-[#595959] mt-0.5">
                {partnership.companions.map(c => c.name).join(' • ')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Progress Indicator */}
      <div className="mb-6 px-1">
        <div className="flex justify-between text-xs font-semibold mb-2">
          <span className="text-[#595959] uppercase tracking-wide">Overall Progress</span>
          <span className="text-[#8B1C4B]">{progress}%</span>
        </div>
        <div className="w-full bg-[#EAE9E0] rounded-full h-2 overflow-hidden">
          <div 
            className="bg-[#002B49] h-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Assigned Families Heading */}
      <div className="mb-3 px-1 mt-8">
        <h3 className="text-[10px] font-bold text-[#595959] tracking-widest uppercase">
          Familias Asignadas • {families.length}
        </h3>
      </div>

      {/* Family Detail Cards */}
      <div className="flex flex-col gap-4 mb-0">
        {families.map(family => {
          const isExpanded = expandedFamilies[family.id];
          return (
            <div id={`family-${family.id}`} key={family.id} className="bg-white rounded-3xl shadow-sm overflow-hidden transition-all duration-300">
              {/* Header: Avatar, Name, Address (Clickable for expand/collapse) */}
              <div
                onClick={() => toggleFamilyExpand(family.id)}
                className="w-full p-4 flex items-center justify-between cursor-pointer hover:bg-[#F3F2EB]/30 transition-colors"
              >
                {/* Lets the keyboard expand the card: its click reaches the header above. */}
                <button aria-expanded={Boolean(isExpanded)} className="flex items-center gap-3 text-left">
                  <Avatar
                    name={family.familyName}
                    photoUrl={family.photoUrl}
                    className="w-12 h-12 text-base shadow-sm border border-white bg-[#EAE9E0] text-[#002B49]"
                  />
                  <div>
                    <h3 className="font-serif font-bold text-lg text-[#002B49] leading-tight">{family.familyName}</h3>
                    <div className="flex items-center gap-1 text-xs text-[#595959] mt-0.5">
                      <MapPin size={12} className="text-[#8B1C4B] shrink-0" />
                      <span className="truncate max-w-[180px]">{family.address}</span>
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={(e) => toggleVisit(e, family.id)}
                    aria-label={`Visita a ${family.familyName}`}
                    aria-pressed={Boolean(family.report.visitedAt)}
                    className="shrink-0 transition-transform hover:scale-110"
                  >
                    {family.report.visitedAt ? (
                      <CheckSquare className="text-[#8B1C4B]" size={22} />
                    ) : (
                      <Square className="text-[#595959] opacity-40" size={22} />
                    )}
                  </button>
                  <div className="shrink-0 text-[#595959]">
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>
              </div>

              {/* Expandable Content */}
              {isExpanded && (
                <div className="border-t border-[#E5E5E0] animate-in slide-in-from-top-2 duration-200">
                  {/* Checklist */}
                  <div className="p-4 pt-5">
                    <h4 className="text-[10px] font-bold text-[#595959] tracking-wider uppercase mb-3">Ministering Checklist</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {checklistMeta.map(item => {
                        const isCompleted = family.report.checklist[item.key];
                        const Icon = item.icon;
                        return (
                          <button 
                            key={item.key}
                            onClick={() => toggleChecklist(family.id, item.key)}
                            aria-pressed={isCompleted}
                            className={`flex items-center justify-between p-3.5 rounded-2xl transition-all text-left bg-[#F3F2EB] hover:bg-[#EAE9E0] ${
                              isCompleted 
                                ? 'text-[#8B1C4B]' 
                                : 'text-[#002B49]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <Icon size={16} className={isCompleted ? 'text-[#8B1C4B]' : 'text-[#8B1C4B] opacity-80'} />
                              <span className="text-sm font-semibold">
                                {item.label}
                              </span>
                            </div>
                            {isCompleted ? (
                              <CheckSquare className="text-[#8B1C4B] shrink-0" size={18} />
                            ) : (
                              <Square className="text-[#595959] shrink-0 opacity-40" size={18} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="px-4 pb-5">
                    <h4 className="text-[10px] font-bold text-[#595959] tracking-wider uppercase mb-2">Notes & Follow-up</h4>
                    <textarea
                      value={family.report.notes}
                      maxLength={5000}
                      onChange={(e) => {
                        const notes = e.target.value;
                        editReport(family.id, () => ({ notes }));
                      }}
                      className="w-full h-24 bg-[#F3F2EB] rounded-2xl p-3.5 text-sm text-[#002B49] placeholder-[#595959]/60 focus:outline-none focus:ring-1 focus:ring-[#8B1C4B] transition-all resize-none"
                      placeholder={`Notes for ${family.familyName}...`}
                    ></textarea>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Save Report Button */}
      {hasChanges && (
        <div id="save-report-btn" className="mt-6 animate-in slide-in-from-bottom-4 duration-300">
          {saveState === 'failed' && (
            <p role="alert" className="mb-3 text-center text-sm font-semibold text-[#8B1C4B]">
              No se pudo guardar el reporte. Inténtalo de nuevo.
            </p>
          )}
          <button
            onClick={saveReport}
            disabled={saveState === 'saving' || saveState === 'saved'}
            className="w-full py-4 bg-[#8B1C4B] hover:bg-[#72153d] text-white rounded-2xl font-bold shadow-sm flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
          >
            <Save size={20} />
            {saveState === 'saved' ? 'Report Saved Successfully!' : saveState === 'saving' ? 'Saving...' : 'Save Report'}
          </button>
        </div>
      )}
    </div>
  );
}
