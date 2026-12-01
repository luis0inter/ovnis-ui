import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ChevronRight, UserRound } from 'lucide-react'
import { useAuth } from '../../../auth/AuthContext.tsx'
import type { Sighting } from '../../../types.ts'
import { deleteSighting, getMySightings } from '../../../services/sightnings.ts'
import ConfirmationDialog from '../../../components/common/ConfirmationDialog.tsx'
import './../../../styles/UserProfile.css'

type HistoryState =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'loaded'; items: Sighting[] }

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
                {/* Columna izquierda: datos del usuario */}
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
                        <article className="ov-profile__record" key={sighting.id}>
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
                                    onClick={() => {
                                        setDeleteError('')
                                        setDeleteTarget(sighting)
                                    }}
                                    disabled={deleting}
                                >
                                    Eliminar
                                </button>
                            </div>
                        </article>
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
