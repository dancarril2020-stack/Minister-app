// Shown in place of a screen's content while its data loads, or when loading fails.
interface LoadStatusProps {
  failed: boolean;
  onRetry: () => void;
}

export function LoadStatus({ failed, onRetry }: LoadStatusProps) {
  if (!failed) {
    return (
      <p role="status" className="p-8 text-center text-sm text-[#595959]">
        Cargando...
      </p>
    );
  }
  return (
    <div role="alert" className="card-panel mt-4 text-center">
      <p className="text-sm text-[#595959] mb-3">No se pudieron cargar los datos. Revisa tu conexión.</p>
      <button onClick={onRetry} className="btn-primary text-sm">
        Reintentar
      </button>
    </div>
  );
}
