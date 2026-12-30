// Screen 07: form to add or edit a family, its photo and its assigned partnership.
import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { LoadStatus } from '../components/LoadStatus';
import { Field, Input, PhoneInput, PhotoPicker, RecordForm, Select, TextArea } from '../components/RecordForm';
import { zones } from '../data/zones';
import { useApi } from '../hooks/useApi';
import { usePhotoUpload } from '../hooks/usePhotoUpload';
import { api, type Family, type FamilyInput, type Partnership } from '../services/apiClient';
import { getCurrentPeriod, getPairName } from '../utils/people';

export function FamilyFormView() {
  const { id } = useParams<{ id: string }>();
  const load = useCallback(async () => {
    const [partnerships, families] = await Promise.all([
      api.listPartnerships(getCurrentPeriod()),
      id ? api.listFamilies() : [],
    ]);
    return { partnerships, family: families.find((family) => family.id === id) };
  }, [id]);
  const { data, failed, retry } = useApi(load);

  if (!data) return <LoadStatus failed={failed} onRetry={retry} />;
  if (id && !data.family) return <p className="p-8 text-center text-[#595959]">Esta familia no existe.</p>;
  return <FamilyForm key={id} family={data.family} partnerships={data.partnerships} />;
}

/** Moves the family to the chosen partnership, or to none when it is empty. */
async function assignFamily(familyId: string, partnershipId: string, partnerships: Partnership[]) {
  const current = partnerships.find(({ active, families }) => active && families.some(({ id }) => id === familyId));
  if ((current?.id ?? '') === partnershipId) return;

  // The API removes the family from its previous partnership, so one update is enough.
  const target = partnerships.find(({ id }) => id === partnershipId) ?? current!;
  const others = target.families.map(({ id }) => id).filter((id) => id !== familyId);
  await api.updatePartnership(
    target.id,
    {
      companions: target.companions.map(({ id }) => id),
      families: partnershipId ? [...others, familyId] : others,
      zoneId: target.zoneId,
      active: target.active,
    },
    getCurrentPeriod(),
  );
}

function FamilyForm({ family, partnerships }: { family?: Family; partnerships: Partnership[] }) {
  const [fields, setFields] = useState({
    familyName: family?.familyName ?? '',
    address: family?.address ?? '',
    zoneId: family?.zoneId ?? '',
    membersCount: String(family?.membersCount ?? ''),
    phone: family?.phone ?? '',
    partnershipId: family?.partnershipId ?? '',
    urgentReason: family?.urgentReason ?? '',
    notes: family?.notes ?? '',
  });
  // Set as soon as a new family is saved: if assigning it fails, trying again must not add it twice.
  const [savedId, setSavedId] = useState(family?.id);
  const { pickPhoto, uploadPhoto } = usePhotoUpload(family?.photoName);

  const bind = (name: keyof typeof fields) => ({
    value: fields[name],
    onChange: (event: { target: { value: string } }) => setFields((prev) => ({ ...prev, [name]: event.target.value })),
  });

  const save = async () => {
    const data: FamilyInput = {
      // Not on this form, but the API clears whatever an update leaves out.
      headOfHousehold: family?.headOfHousehold,
      latitude: family?.latitude,
      longitude: family?.longitude,
      familyName: fields.familyName,
      address: fields.address,
      zoneId: fields.zoneId,
      membersCount: Number(fields.membersCount),
      notes: fields.notes,
      // Empty optional fields are left out, because the API rejects blank text.
      phone: fields.phone.trim() || undefined,
      urgentReason: fields.urgentReason.trim() || undefined,
      photoName: await uploadPhoto(),
    };
    const saved = savedId ? await api.updateFamily(savedId, data) : await api.createFamily(data);
    setSavedId(saved.id);
    await assignFamily(saved.id, fields.partnershipId, partnerships);
  };

  return (
    <RecordForm
      title={family ? family.familyName : 'Nueva familia'}
      isNew={!family}
      backTo="/directory?tab=families"
      onSave={save}
      onDelete={() => api.deleteFamily(family!.id)}
      deleteWarning="¿Eliminar esta familia? También se borrarán su foto y todos sus reportes de visita. No se puede deshacer."
    >
      <PhotoPicker savedUrl={family?.photoUrl} onPick={pickPhoto} />
      <Field label="Nombre de la familia">
        <Input required maxLength={200} placeholder="Familia Pérez Gómez" {...bind('familyName')} />
      </Field>
      <Field label="Dirección">
        <Input required maxLength={200} autoComplete="off" {...bind('address')} />
      </Field>
      <div className="grid grid-cols-[2fr_1fr] gap-3">
        <Field label="Zona">
          <Select required {...bind('zoneId')}>
            <option value="">Elegir...</option>
            {zones.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Miembros">
          <Input required type="number" inputMode="numeric" min={1} max={50} step={1} {...bind('membersCount')} />
        </Field>
      </div>
      <Field label="Teléfono de contacto">
        <PhoneInput {...bind('phone')} />
      </Field>
      <Field label="Compañerismo asignado">
        <Select {...bind('partnershipId')}>
          <option value="">Sin asignar</option>
          {partnerships
            .filter(({ active }) => active)
            .map((partnership) => (
              <option key={partnership.id} value={partnership.id}>
                {getPairName(partnership)}
              </option>
            ))}
        </Select>
      </Field>
      <Field label="Motivo de atención urgente (opcional)">
        <Input maxLength={200} {...bind('urgentReason')} />
      </Field>
      <Field label="Notas (opcional)">
        <TextArea maxLength={5000} {...bind('notes')} />
      </Field>
    </RecordForm>
  );
}
