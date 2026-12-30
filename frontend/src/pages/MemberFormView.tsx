// Form to add or edit a ministrant. Follows the design of the family form (Screen 07).
import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { LoadStatus } from '../components/LoadStatus';
import { Field, Input, PhoneInput, PhotoPicker, RecordForm, Select } from '../components/RecordForm';
import { zones } from '../data/zones';
import { useApi } from '../hooks/useApi';
import { usePhotoUpload } from '../hooks/usePhotoUpload';
import { api, type Member, type MemberInput } from '../services/apiClient';

export function MemberFormView() {
  const { id } = useParams<{ id: string }>();
  const load = useCallback(async () => {
    const members = id ? await api.listMembers() : [];
    return { member: members.find((member) => member.id === id) };
  }, [id]);
  const { data, failed, retry } = useApi(load);

  if (!data) return <LoadStatus failed={failed} onRetry={retry} />;
  if (id && !data.member) return <p className="p-8 text-center text-[#595959]">Este ministrante no existe.</p>;
  return <MemberForm key={id} member={data.member} />;
}

function MemberForm({ member }: { member?: Member }) {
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
      deleteWarning="¿Eliminar este ministrante y su foto? No se puede deshacer."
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
