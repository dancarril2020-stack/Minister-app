// Pieces shared by the family and ministrant forms: layout, inputs, photo picker and buttons.
import { useEffect, useState, type ComponentProps, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Plus } from 'lucide-react';
import { ApiError } from '../services/apiClient';

const inputClass =
  'w-full bg-[#EAE9E0] rounded-2xl px-4 py-3.5 text-[#002B49] placeholder-[#595959]/60 focus:outline-none focus:ring-2 focus:ring-[#8B1C4B]';

/** A label above an input, select or textarea. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-[#595959] mb-1.5 px-1">{label}</span>
      {children}
    </label>
  );
}
export const Input = (props: ComponentProps<'input'>) => <input className={inputClass} {...props} />;
export const Select = (props: ComponentProps<'select'>) => <select className={inputClass} {...props} />;
export const PhoneInput = (props: ComponentProps<'input'>) => (
  // Same rule as the API: digits with common separators.
  <Input
    type="tel"
    autoComplete="off"
    pattern="\+?[\d\s\(\).\-]{7,20}"
    title="De 7 a 20 dígitos"
    {...props}
  />
);
export const TextArea = (props: ComponentProps<'textarea'>) => (
  <textarea className={`${inputClass} resize-none`} rows={3} {...props} />
);

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface PhotoPickerProps {
  /** Link to the photo already saved, if any. */
  savedUrl?: string;
  onPick: (photo: File) => void;
}

/** Round photo button with a preview. The photo is uploaded later, when the form is saved. */
export function PhotoPicker({ savedUrl, onPick }: PhotoPickerProps) {
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [error, setError] = useState<string>();

  // Frees the memory held by a preview when it is replaced or the form closes.
  useEffect(() => () => void (previewUrl && URL.revokeObjectURL(previewUrl)), [previewUrl]);

  const pick = (photo?: File) => {
    if (!photo) return;
    if (!PHOTO_TYPES.includes(photo.type)) return setError('La foto debe ser JPEG, PNG o WebP.');
    if (photo.size > MAX_PHOTO_BYTES) return setError('La foto debe pesar 5 MB o menos.');
    setError(undefined);
    setPreviewUrl(URL.createObjectURL(photo));
    onPick(photo);
  };

  const url = previewUrl ?? savedUrl;
  return (
    <div className="flex flex-col items-center">
      <label className="relative cursor-pointer rounded-full focus-within:ring-2 focus-within:ring-[#8B1C4B]">
        <span className="sr-only">Foto</span>
        <input
          type="file"
          accept={PHOTO_TYPES.join()}
          className="sr-only"
          onChange={(event) => pick(event.target.files?.[0])}
        />
        {url ? (
          <img src={url} alt="Vista previa" className="w-24 h-24 rounded-full object-cover" />
        ) : (
          <span className="w-24 h-24 rounded-full bg-[#EAE9E0] flex items-center justify-center">
            <Camera size={30} className="text-[#8B1C4B]" />
          </span>
        )}
        <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#8B1C4B] border-2 border-[#F3F2EB] text-white flex items-center justify-center">
          <Plus size={16} />
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-[#8B1C4B]">
          {error}
        </p>
      )}
    </div>
  );
}

const describeError = (error: unknown) => {
  if (!(error instanceof ApiError)) return 'Ocurrió un error inesperado. Inténtalo de nuevo.';
  if (error.status === 0) return 'No se pudo conectar con el servidor. Tus datos siguen aquí.';
  if (error.status === 400) return 'Revisa los datos: hay campos que no son válidos.';
  if (error.status === 404) return 'Este registro ya no existe.';
  if (error.status === 409) return 'Pertenece a un compañerismo activo. Cámbialo antes de eliminarlo.';
  if (error.status === 413 || error.status === 415) return 'No se pudo usar esa foto. Prueba con otra.';
  return 'No se pudo completar. Inténtalo de nuevo.';
};

interface RecordFormProps {
  title: string;
  isNew: boolean;
  /** Where to go after saving, deleting or cancelling. */
  backTo: string;
  onSave: () => Promise<void>;
  onDelete: () => Promise<void>;
  deleteWarning: string;
  children: ReactNode;
}

export function RecordForm({ title, isNew, backTo, onSave, onDelete, deleteWarning, children }: RecordFormProps) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(undefined);
    try {
      await action();
      navigate(backTo, { replace: true });
    } catch (failure) {
      setError(describeError(failure));
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(onSave);
  };

  return (
    <form onSubmit={submit} className="animate-in fade-in duration-300 pb-12 pt-2">
      <p className="text-[10px] font-bold text-[#8B1C4B] uppercase tracking-widest mb-1">
        {isNew ? 'Añadir registro' : 'Editar registro'}
      </p>
      <h2 className="text-3xl font-serif font-bold text-[#002B49] mb-6">{title}</h2>

      <div className="flex flex-col gap-4">{children}</div>

      {error && (
        <p role="alert" className="mt-5 text-center text-sm font-semibold text-[#8B1C4B]">
          {error}
        </p>
      )}
      <div className="flex gap-3 mt-6">
        <button
          type="button"
          disabled={busy}
          onClick={() => navigate(backTo, { replace: true })}
          className="flex-1 py-3.5 rounded-2xl bg-white border border-[#E5E5E0] font-bold text-[#595959]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={busy}
          className="flex-[2] py-3.5 rounded-2xl bg-[#8B1C4B] hover:bg-[#72153d] font-bold text-white shadow-md disabled:opacity-60"
        >
          {busy ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
      {!isNew && (
        <button
          type="button"
          disabled={busy}
          onClick={() => window.confirm(deleteWarning) && void run(onDelete)}
          className="w-full mt-4 py-2 text-sm font-bold text-[#8B1C4B] hover:underline"
        >
          Eliminar
        </button>
      )}
    </form>
  );
}
