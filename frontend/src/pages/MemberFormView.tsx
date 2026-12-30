// Form to add or edit a ministrant. Follows the design of the family form (Screen 07).
import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { LoadStatus } from '../components/LoadStatus';
import { Field, Input, PhoneInput, PhotoPicker, RecordForm, Select } from '../components/RecordForm';
import { zones } from '../data/zones';
import { useApi } from '../hooks/useApi';
import { usePhotoUpload } from '../hooks/usePhotoUpload';
import { api, type Member, type MemberInput, type Partnership } from '../services/apiClient';
import { getCurrentPeriod, getPairName } from '../utils/people';

interface MemberData {
  member?: Member;
  /** The active partnership this member belongs to. */
  partnership?: Partnership;
}

export function MemberFormView() {
  const { id } = useParams<{ id: string }>();
  const load = useCallback(async (): Promise<MemberData> => {
    if (!id) return {};
    const [members, partnerships] = await Promise.all([api.listMembers(), api.listPartnerships(getCurrentPeriod())]);
    const member = members.find((item) => item.id === id);
    return { member, partnership: partnerships.find((item) => item.id === member?.partnershipId) };
  }, [id]);
  const { data, failed, retry } = useApi(load);

  if (!data) return <LoadStatus failed={failed} onRetry={retry} />;
  if (id && !data.member) return <p className="p-8 text-center text-[#595959]">Este ministrante no existe.</p>;
  return <MemberForm key={id} {...data} />;
}

/** Explains what deleting this member does to their partnership. */
function getDeleteWarning({ member, partnership }: MemberData) {
  const others = partnership?.companions.filter(({ id }) => id !== member?.id);
  const effect = !others
    ? ''
    : others.length > 0
      ? `En su compañerismo quedará solo ${getPairName({ companions: others })}. `
      : 'Su compañerismo quedará inactivo y sus familias, sin asignar. ';
  return `¿Eliminar este ministrante y su foto? ${effect}No se puede deshacer.`;
}

function MemberForm({ member, partnership }: MemberData) {
  const [name, setName] = useState(member?.name ?? '');
  const [phone, setPhone] = useState(member?.phone ?? '');
  const [zoneId, setZoneId] = useState(member?.zoneId ?? '');
  const { pickPhoto, uploadPhoto } = usePhotoUpload(member?.photoName);

  const save = async () => {
    // Empty optional fields are left out, because the API rejects blank text.
    const data: MemberInput = {
      name,
      phone: phone.trim() || undefined,
      zoneId: zoneId || undefined,
      photoName: await uploadPhoto(),
    };
    await (member ? api.updateMember(member.id, data) : api.createMember(data));
  };

  return (
    <RecordForm
      title={member ? member.name : 'Nuevo ministrante'}
      isNew={!member}
      backTo="/directory?tab=members"
      onSave={save}
      onDelete={() => api.deleteMember(member!.id)}
      deleteWarning={getDeleteWarning({ member, partnership })}
    >
      <PhotoPicker savedUrl={member?.photoUrl} onPick={pickPhoto} />
      <Field label="Nombre">
        <Input required maxLength={200} autoComplete="off" value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Field label="Teléfono">
        <PhoneInput value={phone} onChange={(event) => setPhone(event.target.value)} />
      </Field>
      <Field label="Zona">
        <Select value={zoneId} onChange={(event) => setZoneId(event.target.value)}>
          <option value="">Sin zona</option>
          {zones.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
      </Field>
    </RecordForm>
  );
}
