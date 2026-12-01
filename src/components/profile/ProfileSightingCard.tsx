import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import type { Sighting } from '../../types.ts'

function formatDate(date?: string | null) {
    if (!date) return 'Fecha no disponible'
    const value = new Date(date)
    if (Number.isNaN(value.getTime())) return 'Fecha no disponible'
    return new Intl.DateTimeFormat('es-MX', {
        day: 'numeric', month: 'short', year: 'numeric',
    }).format(value)
}

function formatLocation(sighting: Sighting) {
    const parts = [sighting.lugar, sighting.ciudad, sighting.region].filter(
        (part): part is string => Boolean(part && part.trim())
    )
    return parts.length > 0 ? parts.join(', ') : null
}

interface ProfileSightingCardProps {
    sighting: Sighting
    deleting: boolean
    onDelete: (sighting: Sighting) => void
}

// One row in "Mis avistamientos" (profile history): summary + view/edit/delete actions.
export default function ProfileSightingCard({ sighting, deleting, onDelete }: ProfileSightingCardProps) {
    return (
        <article className="ov-profile__record">
            <div className="ov-profile__record-top">
                <div className="ov-profile__record-text">
                    <h3>{sighting.title ?? 'Registro de avistamiento'}</h3>
                    <p>{formatDate(sighting.fechaHora)} · {formatLocation(sighting) ?? 'Ubicación no disponible'}</p>
                </div>
                <Link
                    to={`/sightings/${sighting.id}`}
                    aria-label={`Ver detalle de ${sighting.title ?? 'avistamiento'}`}
                    className="ov-profile__record-arrow"
                    state={{ from: '/profile' }}
                >
                    <ChevronRight size={22} strokeWidth={1.8} />
                </Link>
            </div>

            <div className="ov-profile__actions">
                <Link to={`/sightings/${sighting.id}`} state={{ from: '/profile' }}>Ver detalle</Link>
                <Link to={`/sightings/${sighting.id}/edit`} state={{ from: '/profile' }}>Editar</Link>
                <button
                    type="button"
                    onClick={() => onDelete(sighting)}
                    disabled={deleting}
                >
                    Eliminar
                </button>
            </div>
        </article>
    )
}
