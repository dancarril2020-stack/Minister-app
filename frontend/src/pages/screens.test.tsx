// Tests for the screens that read and save data, with the backend replaced by a fake.
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeApi, family, partnership } from '../test/fakeApi';
import { DashboardView } from './DashboardView';
import { DirectoryView } from './DirectoryView';
import { FamilyFormView } from './FamilyFormView';
import { MemberFormView } from './MemberFormView';
import { PartnershipDetail } from './PartnershipDetail';

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<DashboardView />} />
        <Route path="/directory" element={<DirectoryView />} />
        <Route path="/directory/new" element={<FamilyFormView />} />
        <Route path="/directory/edit/:id" element={<FamilyFormView />} />
        <Route path="/directory/members/edit/:id" element={<MemberFormView />} />
        <Route path="/partnership/:id" element={<PartnershipDetail />} />
      </Routes>
    </MemoryRouter>,
  );
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

const visited = { checklist: { scriptureReading: true, prayer: false, homeEvening: false, templeAttendance: false }, notes: 'Bien' };
const visit = { ...visited, id: 'v1', partnershipId: 'p1', familyId: 'f1', month: 12, year: 2026, visitedAt: '2026-12-05T00:00:00Z', createdAt: '', updatedAt: '' };
const perez = family('f1', 'Familia Pérez', { partnershipId: 'p1' });
const soto = family('f2', 'Familia Soto', { partnershipId: 'p1', urgentReason: 'Enfermedad' });
const luna = family('f3', 'Familia Luna', { partnershipId: 'p1', zoneId: 'norte' });
const pair = partnership('p1', ['Lucía Vega', 'Andrea Soto'], {
  families: [
    { id: 'f1', familyName: 'Familia Pérez', address: 'Calle 1', visit },
    { id: 'f2', familyName: 'Familia Soto', address: 'Calle 2', visit: null },
    { id: 'f3', familyName: 'Familia Luna', address: 'Calle 3', visit: null },
  ],
});
const otherPair = partnership('p2', ['Carlos Mendoza', 'Javier Ríos']);

beforeEach(() => {
  // Missing from jsdom.
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => vi.unstubAllGlobals());

describe('dashboard', () => {
  it('counts visits and lists urgent families before pending ones', async () => {
    fakeApi({ 'GET partnerships': [pair, otherPair], 'GET families': [luna, perez, soto, family('f4', 'Familia Gil')] });
    open('/');
    expect((await screen.findByText('Familias Asignadas')).parentElement).toHaveTextContent('3/ 475%');
    expect(screen.getByText('Familias sin Visitar').parentElement).toHaveTextContent('2/ 367%');
    const links = screen.getAllByRole('link').map((link) => link.textContent);
    expect(links).toEqual([expect.stringContaining('Enfermedad'), expect.stringContaining('Familia Luna')]);
  });

  it('can retry after a failure', async () => {
    let online = false;
    fakeApi({ 'GET partnerships': () => (online ? { body: [] } : { status: 500, body: {} }), 'GET families': [] });
    open('/');
    await screen.findByRole('alert');
    online = true;
    click('Reintentar');
    expect(await screen.findByText('Zonas')).toBeInTheDocument();
  });
});

describe('directory', () => {
  it('searches without accents, filters by zone and reverses the order', async () => {
    fakeApi({ 'GET members': [], 'GET families': [luna, perez, soto] });
    open('/directory?tab=families');
    const names = () => screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    await screen.findByText('3 familias');
    click('Ordenar de la Z a la A');
    expect(names()).toEqual(['Familia Soto', 'Familia Pérez', 'Familia Luna']);
    type('Buscar por nombre', 'perez');
    expect(names()).toEqual(['Familia Pérez']);
    type('Buscar por nombre', '');
    click('Norte');
    expect(names()).toEqual(['Familia Luna']);
  });
});

describe('family form', () => {
  const fill = () => {
    type('Nombre de la familia', 'Familia Gil');
    type('Dirección', 'Av. Reforma 124');
    type('Zona', 'sur');
    type('Miembros', '4');
  };

  it('does not add the family twice when assigning it fails and is retried', async () => {
    let fails = true;
    const created = family('f9', 'Familia Gil');
    const { changes } = fakeApi({
      'GET partnerships': [pair, otherPair],
      'POST families': { ...created },
      'PUT families/f9': created,
      'PUT partnerships/p2': () => (fails ? { status: 500, body: {} } : { body: otherPair }),
      'GET members': [],
      'GET families': [],
    });
    open('/directory/new');
    await screen.findByText('Nueva familia');
    fill();
    type('Compañerismo asignado', 'p2');
    click('Guardar');
    await screen.findByRole('alert');
    fails = false;
    click('Guardar');
    await screen.findByText('Directorio');

    expect(changes().map(({ route }) => route)).toEqual([
      'POST families',
      'PUT partnerships/p2',
      'PUT families/f9',
      'PUT partnerships/p2',
    ]);
    expect(changes()[0].data).toEqual({
      familyName: 'Familia Gil',
      address: 'Av. Reforma 124',
      zoneId: 'sur',
      membersCount: 4,
      notes: '',
    });
    expect(changes()[3].data).toEqual({
      companions: ['p2-Carlos Mendoza', 'p2-Javier Ríos'],
      families: ['f9'],
      zoneId: 'centro',
      active: true,
    });
  });

  it('keeps the fields it does not show, and leaves the partnership alone when unchanged', async () => {
    const mapped = { ...perez, latitude: 19.4, longitude: -99.1, photoName: 'perez.jpg' };
    const { changes } = fakeApi({ 'GET partnerships': [pair], 'GET families': [mapped], 'GET members': [], 'PUT families/f1': mapped });
    open('/directory/edit/f1');
    await screen.findByLabelText('Dirección');
    type('Dirección', 'Calle 9');
    click('Guardar');
    await screen.findByText('Directorio');
    expect(changes()).toEqual([
      {
        route: 'PUT families/f1',
        data: expect.objectContaining({ address: 'Calle 9', latitude: 19.4, longitude: -99.1, photoName: 'perez.jpg' }),
      },
    ]);
  });

  it('can leave a family without a partnership', async () => {
    const { changes } = fakeApi({
      'GET partnerships': [pair],
      'GET families': [perez],
      'GET members': [],
      'PUT families/f1': perez,
      'PUT partnerships/p1': pair,
    });
    open('/directory/edit/f1');
    await screen.findByLabelText('Dirección');
    type('Compañerismo asignado', '');
    click('Guardar');
    await screen.findByText('Directorio');
    expect(changes()[1].data).toMatchObject({ families: ['f2', 'f3'] });
  });

  it('only deletes after a confirmation', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    const { changes } = fakeApi({
      'GET partnerships': [pair],
      'GET families': [perez],
      'GET members': [],
      'DELETE families/f1': () => ({ status: 204 }),
    });
    open('/directory/edit/f1');
    await screen.findByLabelText('Dirección');
    click('Eliminar');
    expect(changes()).toEqual([]);
    click('Eliminar');
    await screen.findByText('Directorio');
    expect(changes()).toHaveLength(1);
    confirm.mockRestore();
  });

  it('uploads the photo once, even when saving is retried', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }));
    let fails = true;
    const { changes } = fakeApi({
      'GET partnerships': [],
      'POST upload': { photoName: 'new.jpg', photoUrl: 'x' },
      'POST families': () => (fails ? { status: 500, body: {} } : { status: 201, body: family('f9', 'Familia Gil') }),
      'GET members': [],
      'GET families': [],
    });
    open('/directory/new');
    await screen.findByText('Nueva familia');
    fill();
    const pick = (file: File) => fireEvent.change(screen.getByLabelText(/^Foto/), { target: { files: [file] } });
    pick(new File(['x'], 'a.pdf', { type: 'application/pdf' }));
    expect(screen.getByRole('alert')).toHaveTextContent('JPEG, PNG o WebP');
    pick(new File(['x'], 'a.jpg', { type: 'image/jpeg' }));
    click('Guardar');
    await screen.findByRole('alert');
    fails = false;
    click('Guardar');
    await screen.findByText('Directorio');
    expect(changes().map(({ route }) => route)).toEqual(['POST upload', 'POST families', 'POST families']);
    expect(changes()[2].data).toMatchObject({ photoName: 'new.jpg' });
  });
});

describe('member form', () => {
  it.each([
    ['a pair', ['Lucía', 'Andrea'], 'quedará solo Andrea.'],
    ['the last companion', ['Lucía'], 'quedará inactivo'],
  ])('warns what deleting does to %s', async (_case, names, warning) => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const lucia = { id: 'p1-Lucía', name: 'Lucía', partnershipId: 'p1', createdAt: '', updatedAt: '' };
    const { changes } = fakeApi({
      'GET members': [lucia],
      'GET partnerships': [otherPair, partnership('p1', names)],
      'GET families': [],
      [`DELETE members/${lucia.id}`]: () => ({ status: 204 }),
    });
    open(`/directory/members/edit/${lucia.id}`);
    await screen.findByLabelText('Nombre');
    click('Eliminar');
    await screen.findByText('Directorio');
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining(warning));
    expect(changes()).toHaveLength(1);
    confirm.mockRestore();
  });
});

describe('partnership detail', () => {
  it('saves only the families that changed, and keeps the edits when saving fails', async () => {
    const { changes } = fakeApi({ 'GET partnerships': [pair], 'POST visits': () => ({ status: 500, body: {} }) });
    open('/partnership/p1');
    expect(await screen.findByText('33%')).toBeInTheDocument();
    click('Visita a Familia Soto');
    expect(screen.getByText('67%')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('heading', { name: 'Familia Soto' }));
    click('Oración');
    fireEvent.change(screen.getByPlaceholderText(/Familia Soto/), { target: { value: 'Llamar el lunes' } });
    click('Save Report');

    await screen.findByRole('alert');
    expect(screen.getByPlaceholderText(/Familia Soto/)).toHaveValue('Llamar el lunes');
    const today = new Date();
    expect(changes()).toEqual([
      {
        route: 'POST visits',
        data: {
          partnershipId: 'p1',
          familyId: 'f2',
          month: today.getMonth() + 1,
          year: today.getFullYear(),
          checklist: { scriptureReading: false, prayer: true, homeEvening: false, templeAttendance: false },
          notes: 'Llamar el lunes',
          visitedAt: expect.any(String),
        },
      },
    ]);
  });

  it('keeps the visit date when only the notes change', async () => {
    const { changes } = fakeApi({ 'GET partnerships': [pair], 'POST visits': pair });
    open('/partnership/p1');
    fireEvent.click(await screen.findByRole('heading', { name: 'Familia Pérez' }));
    const card = document.getElementById('family-f1')!;
    fireEvent.change(within(card).getByRole('textbox'), { target: { value: 'Muy bien' } });
    click('Save Report');
    await waitFor(() => expect(changes()).toHaveLength(1));
    // Exactly these fields: the API rejects a report that also carries its id or dates.
    expect(changes()[0].data).toEqual({
      partnershipId: 'p1',
      familyId: 'f1',
      month: expect.any(Number),
      year: expect.any(Number),
      checklist: visited.checklist,
      notes: 'Muy bien',
      visitedAt: visit.visitedAt,
    });
  });
});
