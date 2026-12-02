import { Link } from 'react-router'
import { ArrowRight, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../../auth/AuthContext.tsx'

export default function AccountSettings() {
    const { user, isAuthenticated } = useAuth()

    if (!user) return null

    return (
        <section className="settings-panel" aria-labelledby="settings-account-title">
            <div className="settings-panel-heading">
                <span className="settings-panel-icon"><UserRound size={20} aria-hidden="true" /></span>
                <div>
                    <span className="settings-panel-index">01 / CUENTA</span>
                    <h2 id="settings-account-title">Mi cuenta</h2>
                </div>
            </div>

            <div className="settings-account-grid">
                <div className="settings-account-field">
                    <span>Nombre de usuario</span>
                    <strong>{user.username}</strong>
                </div>
                <div className="settings-account-field">
                    <span>Rol de acceso</span>
                    <strong className="settings-role"><ShieldCheck size={15} aria-hidden="true" />{user.role}</strong>
                </div>
                <div className="settings-account-field">
                    <span>Estado de sesión</span>
                    <strong className="settings-session-status">
                        <span aria-hidden="true" />{isAuthenticated ? 'Sesión activa' : 'Sesión inactiva'}
                    </strong>
                </div>
            </div>

            {user.role === 'ADMIN' ? (
                <Link className="settings-action settings-action--secondary" to="/admin/users">
                    Gestionar usuarios <ArrowRight size={16} aria-hidden="true" />
                </Link>
            ) : (
                <Link className="settings-action settings-action--secondary" to="/profile">
                    Consultar mi perfil <ArrowRight size={16} aria-hidden="true" />
                </Link>
            )}
        </section>
    )
}

