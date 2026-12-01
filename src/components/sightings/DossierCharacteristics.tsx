import type { Caracteristica } from '../../types.ts'

interface DossierCharacteristicsProps {
    caracteristicas: Caracteristica[]
}

// Right-side analysis panel: the sighting's selected characteristics.
// Always renders the <aside> itself to keep the 3-column dossier grid aligned,
// even when there are no characteristics to show.
export default function DossierCharacteristics({ caracteristicas }: DossierCharacteristicsProps) {
    return (
        <aside className="dossier-side">
            {caracteristicas.length > 0 && (
                <div className="hud-border dossier-panel">
                    <span className="dossier-label">Características</span>
                    <ul className="dossier-tags">
                        {caracteristicas.map(c => <li key={c.id}>{c.nombre}</li>)}
                    </ul>
                </div>
            )}
        </aside>
    )
}
