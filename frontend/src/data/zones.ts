// The zones of the ward. Fixed for now: Epic 4 lets managers draw and rename them on the map.

export interface Zone {
  id: string;
  name: string;
  /** Tailwind classes for the small dot and for the tag. */
  dot: string;
  tag: string;
}

export const zones: Zone[] = [
  { id: 'centro', name: 'Centro', dot: 'bg-[#002B49]', tag: 'bg-blue-100 text-blue-800 border-blue-200' },
  { id: 'norte', name: 'Norte', dot: 'bg-[#8B1C4B]', tag: 'bg-[#F8E9F0] text-[#8B1C4B] border-[#8B1C4B]/20' },
  { id: 'sur', name: 'Sur', dot: 'bg-[#0B5A7D]', tag: 'bg-green-100 text-green-800 border-green-200' },
  { id: 'oriente', name: 'Oriente', dot: 'bg-[#8A6D2F]', tag: 'bg-amber-100 text-amber-800 border-amber-200' },
];

/** Finds a zone. Unknown ids show as they are instead of breaking the screen. */
export const getZone = (id: string): Zone =>
  zones.find((zone) => zone.id === id) ?? {
    id,
    name: id,
    dot: 'bg-[#595959]',
    tag: 'bg-[#EAE9E0] text-[#002B49] border-[#E5E5E0]',
  };
