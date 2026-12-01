import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../../auth/AuthContext.tsx'
import type { Sighting } from '../../../types.ts'
import { deleteSighting, getMySightings } from '../../../services/sightnings.ts'
import ConfirmationDialog from '../../../components/common/ConfirmationDialog.tsx'
import ProfileIdentityCard from '../../../components/profile/ProfileIdentityCard.tsx'
import ProfileSightingCard from '../../../components/profile/ProfileSightingCard.tsx'
import './../../../styles/UserProfile.css'

type HistoryState =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'loaded'; items: Sighting[] }

export default function UserProfile() {
    const { user, authFetch } = useAuth()
    const [data, setData] = useState<HistoryState>({ status: 'loading' })
    const [attempt, setAttempt] = useState(0)
    const [deleteTarget, setDeleteTarget] = useState<Sighting | null>(null)
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState('')

    // HU-025 (SCRUM-75/76): GET /api/user/me/sightings ya filtra por el usuario
    // autenticado en el backend (criterio 2: no mezcla avistamientos de otros usuarios).
    useEffect(() => {
        let cancelled = false
        setData({ status: 'loading' })
        getMySightings(authFetch)
            .then(items => { if (!cancelled) setData({ status: 'loaded', items }) })
            .catch((err: Error) => { if (!cancelled) setData({ status: 'error', message: err.message }) })
        return () => { cancelled = true }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [attempt])

    return (
        <main className="ov-profile" id="contenido">
            <div className="ov-profile__intro">
                <span className="ov-profile__eyebrow">// ARCHIVO PERSONAL</span>
                <h1>Mi perfil</h1>
                <p>Tus registros dentro de la red de observación.</p>
            </div>

            <div className="ov-profile__columns">
                <ProfileIdentityCard user={user} />

                {/* Columna derecha: historial de avistamientos */}
                <section className="ov-profile__panel ov-profile__history" aria-labelledby="ov-profile-history-title">
                    <div className="ov-profile__history-head">
                        <h2 id="ov-profile-history-title">Mis avistamientos</h2>
                        <Link to="/sightings/new" state={{ from: '/profile' }}>+ Nuevo avistamiento</Link>
                    </div>

                    <div className="ov-profile__rule" />

                    {data.status === 'loading' && (
                        <p className="ov-profile__message" role="status">Cargando tus avistamientos...</p>
                    )}

                    {data.status === 'error' && (
                        <div className="ov-profile__error" role="alert">
                            <p>{data.message}</p>
                            <button type="button" className="ov-profile__retry" onClick={() => setAttempt(n => n + 1)}>
                                Reintentar
                            </button>
                        </div>
                    )}

                    {data.status === 'loaded' && data.items.length === 0 && (
                        <div className="ov-profile__empty">
                            <h3>Aún no tienes avistamientos</h3>
                            <p>Cuando publiques uno, aparecerá en tu historial.</p>
                        </div>
                    )}

                    {data.status === 'loaded' && data.items.map(sighting => (
                        <ProfileSightingCard
                            key={sighting.id}
                            sighting={sighting}
                            deleting={deleting}
                            onDelete={target => {
                                setDeleteError('')
                                setDeleteTarget(target)
                            }}
                        />
                    ))}
                </section>
            </div>

            {deleteTarget && (
                <ConfirmationDialog
                    title="Eliminar avistamiento"
                    pending={deleting}
                    onCancel={() => {
                        if (deleting) return
                        setDeleteError('')
                        setDeleteTarget(null)
                    }}
                    message="Estás a punto de eliminar el siguiente avistamiento:"
                    description="Esta acción es permanente y no se puede deshacer"
                    confirmLabel="Eliminar avistamiento"
                    pendingLabel="Eliminando avistamiento..."
                    error={deleteError}
                    itemName={deleteTarget.title ?? 'Avistamiento sin título'}
                    onConfirm={async () => {
                        setDeleteError('')
                        setDeleting(true)
                        try {
                            await deleteSighting(String(deleteTarget.id), authFetch)
                            setDeleteTarget(null)
                            setAttempt(n => n + 1)
                        } catch (err: unknown) {
                            setDeleteError(err instanceof Error ? err.message : 'No se pudo eliminar el avistamiento.')
                        } finally {
                            setDeleting(false)
                        }
                    }}
                />
            )}
        </main>
    )
}
