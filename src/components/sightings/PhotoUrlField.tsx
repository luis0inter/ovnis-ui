interface PhotoUrlFieldProps {
    value: string
    failed: boolean
    onChange: (value: string) => void
    onPreviewError: () => void
}

// Optional photo URL field with a live preview (HU-005, SCRUM-26/27). The
// backend has no file upload — fotoUrl is just a URL to an already-hosted image.
export default function PhotoUrlField({ value, failed, onChange, onPreviewError }: PhotoUrlFieldProps) {
    return (
        <div className="sf-field">
            <label className="sf-label" htmlFor="sf-foto">URL de la fotografía (opcional)</label>
            <input
                className="sf-input"
                id="sf-foto"
                type="url"
                placeholder="https://..."
                value={value}
                onChange={e => onChange(e.target.value)}
            />
            {value.trim() && (
                failed ? (
                    <p className="sf-hint">No se pudo cargar la vista previa de esa URL.</p>
                ) : (
                    <div className="sf-photo-preview">
                        <img src={value.trim()} alt="Vista previa de la fotografía" onError={onPreviewError} />
                    </div>
                )
            )}
        </div>
    )
}
