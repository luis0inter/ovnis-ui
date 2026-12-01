import type { Caracteristica } from '../../types.ts'

export type CharacteristicsState =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'loaded'; items: Caracteristica[] }

interface CharacteristicsPickerProps {
    state: CharacteristicsState
    selectedIds: Set<number>
    onToggle: (id: number) => void
}

// Characteristic chip selector for the Nuevo/Editar avistamiento form
// (HU-032): same catalog shown in both modes, at least one must be selected.
export default function CharacteristicsPicker({ state, selectedIds, onToggle }: CharacteristicsPickerProps) {
    return (
        <div className="sf-field">
            <span className="sf-label">Características</span>

            {state.status === 'loading' && (
                <p className="sf-loading" role="status" aria-live="polite">
                    <span className="sf-loading-dot" aria-hidden="true" />
                    Cargando características…
                </p>
            )}

            {state.status === 'error' && (
                <p className="ov-profile__error" role="alert">{state.message}</p>
            )}

            {state.status === 'loaded' && state.items.length === 0 && (
                <p className="sf-hint">El administrador aún no ha registrado características.</p>
            )}

            {state.status === 'loaded' && state.items.length > 0 && (
                <div className="sf-chips" role="group" aria-label="Características disponibles">
                    {state.items.map(c => {
                        const checked = selectedIds.has(c.id)
                        return (
                            <button
                                key={c.id}
                                type="button"
                                className={`sf-chip${checked ? ' sf-chip--selected' : ''}`}
                                aria-pressed={checked}
                                onClick={() => onToggle(c.id)}
                            >
                                {c.nombre}
                            </button>
                        )
                    })}
                </div>
            )}
            <p className="sf-hint">Selecciona al menos una característica para poder publicar.</p>
        </div>
    )
}
