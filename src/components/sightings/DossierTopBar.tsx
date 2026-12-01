import { Link } from 'react-router'
import type { User } from '../../../types.ts'

interface DossierTopBarProps {
    backTo: string
    backLabel: string
    user: User | null
}

// Top bar of the sighting detail ("dossier"): back link on the left, auth
// shortcut on the right so a visitor without a session can reach login.
export default function DossierTopBar({ backTo, backLabel, user }: DossierTopBarProps) {
    return (
        <div className="dossier-top">
            <Link to={backTo} className="dossier-back">← {backLabel}</Link>
            <div className="dossier-top-right">
                <span className="dossier-tag">CLASSIFIED INVESTIGATIVE DOSSIER // DECLASSIFIED ARCHIVE</span>
                {user ? (
                    <Link to="/profile" className="dossier-auth">MI PERFIL</Link>
                ) : (
                    <Link to="/login" className="dossier-auth">INICIAR SESIÓN</Link>
                )}
            </div>
        </div>
    )
}
