import { UserRound } from 'lucide-react'
import type { User } from '../../../types.ts'

interface ProfileIdentityCardProps {
    user: User | null
}

// Left column of "Mi perfil": avatar, display name and account type.
export default function ProfileIdentityCard({ user }: ProfileIdentityCardProps) {
    return (
        <aside className="ov-profile__panel ov-profile__identity" aria-label="Datos del usuario">
            <div className="ov-profile__user">
                <div className="ov-profile__avatar" aria-hidden="true">
                    <UserRound size={23} strokeWidth={1.7} />
                </div>
                <div className="ov-profile__user-info">
                    <h2>{user?.username === 'observador_demo' ? 'Observador' : (user?.username ?? 'Observador')}</h2>
                    <span>@{user?.username ?? 'usuario'}</span>
                </div>
            </div>

            <div className="ov-profile__rule" />

            <dl className="ov-profile__account">
                <dt>TIPO DE CUENTA</dt>
                <dd>{user?.role === 'ADMIN' ? 'Administrador' : 'Usuario registrado'}</dd>
            </dl>
        </aside>
    )
}
