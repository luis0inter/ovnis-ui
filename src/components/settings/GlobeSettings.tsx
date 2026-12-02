import { useState } from 'react'
import { Globe2, RotateCcw, Save } from 'lucide-react'
import SettingsToggle from './SettingsToggle.tsx'
import {
    DEFAULT_GLOBE_PREFERENCES,
    getDefaultGlobePreferences,
    readGlobePreferences,
    saveGlobePreferences,
    type GlobePreferences,
} from '../../utils/globePreferences.ts'

interface StatusMessage {
    type: 'success' | 'error'
    text: string
}

export default function GlobeSettings() {
    const [saved, setSaved] = useState<GlobePreferences>(() => readGlobePreferences())
    const [draft, setDraft] = useState<GlobePreferences>(() => readGlobePreferences())
    const [status, setStatus] = useState<StatusMessage | null>(null)

    const hasChanges = draft.autoRotate !== saved.autoRotate
        || draft.showInstructions !== saved.showInstructions

    function updateDraft(key: keyof GlobePreferences, value: boolean) {
        setDraft(previous => ({ ...previous, [key]: value }))
        setStatus(null)
    }

    function handleSave() {
        try {
            saveGlobePreferences(draft)
            setSaved({ ...draft })
            setStatus({
                type: 'success',
                text: 'Preferencias guardadas correctamente.',
            })
        } catch (error) {
            setStatus({
                type: 'error',
                text: error instanceof Error
                    ? error.message
                    : 'No fue posible guardar las preferencias.',
            })
        }
    }

    function handleReset() {
        setDraft(getDefaultGlobePreferences())
        setStatus({
            type: 'success',
            text: 'Valores predeterminados restaurados en el formulario. Guarda para aplicarlos.',
        })
    }

    return (
        <section className="settings-panel" aria-labelledby="settings-globe-title">
            <div className="settings-panel-heading">
                <span className="settings-panel-icon"><Globe2 size={20} aria-hidden="true" /></span>
                <div>
                    <span className="settings-panel-index">02 / VISUALIZACIÓN</span>
                    <h2 id="settings-globe-title">Visualización orbital</h2>
                </div>
            </div>

            <SettingsToggle
                id="globe-auto-rotate"
                label="Rotación automática"
                description="Inicia automáticamente la rotación del planeta al abrir el archivo orbital."
                checked={draft.autoRotate}
                onChange={(checked) => updateDraft('autoRotate', checked)}
            />

            <SettingsToggle
                id="globe-instructions"
                label="Instrucciones de interacción"
                description="Muestra controles informativos para girar y acercar el planeta."
                checked={draft.showInstructions}
                onChange={(checked) => updateDraft('showInstructions', checked)}
            />

            <p className="settings-storage-note">
                Las preferencias se almacenan localmente en este navegador y no se sincronizan entre dispositivos.
            </p>

            {status && (
                <p
                    className={`settings-status settings-status--${status.type}`}
                    role={status.type === 'error' ? 'alert' : 'status'}
                >
                    {status.text}
                </p>
            )}

            <div className="settings-actions">
                <button
                    type="button"
                    className="settings-action settings-action--secondary"
                    onClick={handleReset}
                    disabled={draft.autoRotate === DEFAULT_GLOBE_PREFERENCES.autoRotate
                        && draft.showInstructions === DEFAULT_GLOBE_PREFERENCES.showInstructions}
                >
                    <RotateCcw size={16} aria-hidden="true" /> Restablecer
                </button>
                <button
                    type="button"
                    className="settings-action settings-action--primary"
                    onClick={handleSave}
                    disabled={!hasChanges}
                >
                    <Save size={16} aria-hidden="true" /> Guardar preferencias
                </button>
            </div>
        </section>
    )
}

