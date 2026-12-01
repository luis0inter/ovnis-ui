import { Link } from 'react-router'
import { Calendar, MapPin, Trash2 } from 'lucide-react'
import type { Sighting } from '../../types.ts'

function formatDate(iso: string) {
    const d = new Date(iso)
    const date = d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
    const hora = d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
    return `${date} // ${hora}`
}

function formatLocation(a: { lugar: string | null; ciudad: string | null; region: string | null }) {
    const parts = [a.lugar, a.ciudad, a.region].filter((part): part is string => Boolean(part && part.trim()))
    return parts.length > 0 ? parts.join(', ') : null
}

interface DossierInfoProps {
    sighting: Sighting
    canEdit: boolean
    canDelete: boolean
    deleting: boolean
    fromProfile: boolean
    onOpenDelete: () => void
}

// Left column of the dossier: case number, title, location/date, description,
// and the owner-only edit/delete actions.
export default function DossierInfo({ sighting, canEdit, canDelete, deleting, fromProfile, onOpenDelete }: DossierInfoProps) {
    return (
        <div className="dossier-info">
            <div>
                <span className="dossier-case">CASE #{sighting.id}</span>
                <h1 className="dossier-title">{sighting.title ?? 'Untitled Sighting'}</h1>
            </div>
            <div className="dossier-meta">
                <div><MapPin size={14} /><span>{formatLocation(sighting) ?? 'Location unknown'}</span></div>
                {sighting.fechaHora && (
                    <div className="dossier-meta-dim"><Calendar size={14} /><span>{formatDate(sighting.fechaHora)}</span></div>
                )}
            </div>
            <p className="dossier-desc">{sighting.description ?? 'No description on file.'}</p>

            {(canEdit || canDelete) && (
                <div className="dossier-actions">
                    {canEdit && (
                        <Link
                            className="dossier-edit-link"
                            to={`/sightings/${sighting.id}/edit`}
                            state={fromProfile ? { from: '/profile' } : undefined}
                        >
                            Editar avistamiento
                            <span aria-hidden="true">→</span>
                        </Link>
                    )}

                    {canDelete && (
                        <button
                            className="dossier-delete-btn"
                            type="button"
                            onClick={onOpenDelete}
                            disabled={deleting}
                            aria-haspopup="dialog"
                        >
                            <Trash2 size={16} aria-hidden="true" />
                            Eliminar avistamiento
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}
