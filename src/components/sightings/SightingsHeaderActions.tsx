import { Link } from 'react-router'
import type { Role } from '../../../types.ts'

interface SightingsHeaderActionsProps {
    role: Role | undefined
}

// Role-specific call to action next to the "Avistamientos reportados" heading:
// admins manage characteristics, registered users can publish a new sighting.
export default function SightingsHeaderActions({ role }: SightingsHeaderActionsProps) {
    if (role === 'ADMIN') {
        return (
            <Link to="/admin/characteristics" className="uh-secondary-action">
                Administrar características
            </Link>
        )
    }

    if (role === 'USER') {
        return (
            <Link to="/sightings/new" className="uh-secondary-action">
                Publicar un avistamiento
            </Link>
        )
    }

    return null
}
