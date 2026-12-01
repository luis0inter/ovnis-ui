import { Calendar, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import type { Sighting } from '../../types.ts'

function formatDate(iso?: string | null) {
    if (!iso) return null
    const value = new Date(iso)
    if (Number.isNaN(value.getTime())) return null
    return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).format(value)
}

function formatLocation(sighting: Sighting) {
    const parts = [sighting.lugar, sighting.ciudad, sighting.region].filter(
        (part): part is string => Boolean(part && part.trim())
    )
    return parts.length > 0 ? parts.join(', ') : null
}

interface SightingCardProps {
    sighting: Sighting
}

// One card in the public Sightings grid.
export default function SightingCard({ sighting }: SightingCardProps) {
    const date = formatDate(sighting.fechaHora)
    const location = formatLocation(sighting)

    return (
        <Link className="uh-sighting-card" to={`/sightings/${sighting.id}`}>
            <div className="uh-sighting-media">
                {sighting.fotoUrl ? (
                    <img src={sighting.fotoUrl} alt="" />
                ) : (
                    <span>SIN IMAGEN</span>
                )}
            </div>
            <div className="uh-sighting-body">
                <strong>{sighting.title ?? 'Avistamiento sin título'}</strong>
                <div className="uh-sighting-meta">
                    <span><MapPin size={13} aria-hidden="true"/> {location ?? 'Ubicación no disponible'}</span>
                    {date && <span><Calendar size={13} aria-hidden="true"/> {date}</span>}
                </div>
                {sighting.description && <p>{sighting.description}</p>}
            </div>
        </Link>
    )
}
