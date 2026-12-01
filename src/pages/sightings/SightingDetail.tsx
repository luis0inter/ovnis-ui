import {useEffect, useState} from 'react'
import {Link, useLocation, useParams, useNavigate} from 'react-router'
import {Calendar, MapPin, Trash2} from 'lucide-react'
import type {Sighting} from '../../types.ts'
import {getSightingById, deleteSighting} from "../../services/sightnings.ts";
import {useAuth} from '../../auth/AuthContext.tsx'
import "../../styles/SightingDetail.css"
import ConfirmationDialog from "../../components/common/ConfirmationDialog.tsx";

type State =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'notFound' }
    | { status: 'loaded'; avistamiento: Sighting }

const LIST_ROUTE = '/sightings'

function formatDate(iso: string) {
    const d = new Date(iso)
    const date = d.toLocaleDateString('es-MX', {day: 'numeric', month: 'long', year: 'numeric'})
    const hora = d.toLocaleTimeString('es-MX', {hour: '2-digit', minute: '2-digit'})
    return `${date} // ${hora}`
}

function formatLocation(a: { lugar: string | null; ciudad: string | null; region: string | null }) {
    const parts = [a.lugar, a.ciudad, a.region].filter((part): part is string => Boolean(part && part.trim()))
    return parts.length > 0 ? parts.join(', ') : null
}

export default function SightingDetail() {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const [state, setState] = useState<State>({status: 'loading'})
    const [attempt, setAttempt] = useState(0)
    const {id} = useParams()
    const {user, authFetch} = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const fromProfile = (location.state as { from?: string } | null)?.from === '/profile'
    const isOwner = user !== null &&
        state.status === 'loaded' && user.username === state.avistamiento.creator;
    const canEdit = isOwner && user?.role === 'USER';
    const canDelete = isOwner && user?.role === 'USER';

    useEffect(() => {
        if (!id) return
        let cancelled = false
        setState({status: 'loading'})
        getSightingById(id)
            .then(a => {
                if (!cancelled) setState(a ? {status: 'loaded', avistamiento: a} : {status: 'notFound'})
            })
            .catch((err: Error) => {
                if (!cancelled) setState({status: 'error', message: err.message})
            })
        return () => {
            cancelled = true
        }

    }, [id, attempt])

    function handleOpenDelete() {
        if(deleting || !canDelete)return
        setDeleteError('');
        setShowDeleteDialog(true);
    }

    async function handleConfirmDelete() {
        if (
            !id ||
            !canDelete ||
            deleting ||
            !showDeleteDialog ||
            state.status !== 'loaded' ||
            String(state.avistamiento.id) !== id
        ) return;

        setDeleteError('');
        setDeleting(true);

        try {
            await deleteSighting(id, authFetch);

            setShowDeleteDialog(false);
            navigate(fromProfile ? '/profile' : LIST_ROUTE, { replace: true });

        } catch (err: unknown) {
            setDeleteError(
                err instanceof Error
                    ? err.message
                    : 'No se pudo eliminar el avistamiento.'
            );
        } finally {
            setDeleting(false);
        }
    }

    function handleCancelDelete() {
            if(deleting)return
            setDeleteError('');
            setShowDeleteDialog(false);
            if (fromProfile) navigate('/profile', { replace: true })
    }


    return (
        <section className="dossier">
            <div className="dossier-top">
                <Link to={fromProfile ? '/profile' : LIST_ROUTE} className="dossier-back">← {fromProfile ? 'Volver al perfil' : 'Volver a avistamientos'}</Link>
                <div className="dossier-top-right">
                    <span className="dossier-tag">CLASSIFIED INVESTIGATIVE DOSSIER // DECLASSIFIED ARCHIVE</span>
                    {/* HU-036 (SCRUM-58/59): un visitante sin sesión necesita una forma de
                        llegar a login/registro desde el detalle público. */}
                    {user ? (
                        <Link to="/profile" className="dossier-auth">MI PERFIL</Link>
                    ) : (
                        <Link to="/login" className="dossier-auth">INICIAR SESIÓN</Link>
                    )}
                </div>
            </div>

            {state.status === 'loading' && <p className="dossier-status">RETRIEVING CASE FILE…</p>}

            {state.status === 'notFound' && (
                <p className="dossier-status">CASE FILE NOT FOUND OR NO LONGER AVAILABLE.</p>
            )}

            {state.status === 'error' && (
                <div className="dossier-status">
                    <p>{state.message}</p>
                    <button className="dossier-btn" onClick={() => setAttempt(n => n + 1)}>Retry →</button>
                </div>
            )}

            {state.status === 'loaded' && (() => {
                const a = state.avistamiento
                return (
                    <div className="dossier-grid">
                        {canDelete && showDeleteDialog &&
                            <ConfirmationDialog title={"Eliminar avistamiento"} pending={deleting}
                                                onCancel={handleCancelDelete}
                                                message={`Estas apunto de eliminar el siguiente avistamiento:`}
                                                description={"Esta acción es permanente y no se puede deshacer"}
                                                confirmLabel={"Eliminar avistamiento"} onConfirm={handleConfirmDelete}
                                                error={deleteError}
                                                itemName={a.title ?? 'Untitled Sighting'}
                                                pendingLabel={"Eliminando avistamiento..."}
                            />}
                        {/* Left: case narrative */}
                        <div className="dossier-info">
                            <div>
                                <span className="dossier-case">CASE #{a.id}</span>
                                <h1 className="dossier-title">{a.title ?? 'Untitled Sighting'}</h1>

                            </div>
                            <div className="dossier-meta">
                                <div><MapPin size={14}/><span>{formatLocation(a) ?? 'Location unknown'}</span></div>
                                {a.fechaHora && (
                                    <div className="dossier-meta-dim"><Calendar
                                        size={14}/><span>{formatDate(a.fechaHora)}</span></div>
                                )}
                            </div>
                            <p className="dossier-desc">{a.description ?? 'No description on file.'}</p>
                            <div className="dossier-actions">
                                {(canEdit || canDelete) && (
                                    <div className="dossier-actions">
                                        {canEdit && (
                                            <Link
                                                className="dossier-edit-link"
                                                to={`/sightings/${a.id}/edit`}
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
                                                onClick={handleOpenDelete}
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

                        </div>


                        {/* Center: evidence viewer */}
                        <div className="dossier-media">
                            {a.fotoUrl ? (
                                <div className="hud-border dossier-photo">
                                    <img src={a.fotoUrl} alt={`Fotografía del avistamiento ${a.id}`}/>
                                </div>
                            ) : (
                                <div className="hud-border dossier-photo dossier-photo-empty">NO MEDIA ON FILE</div>
                            )}
                        </div>

                        {/* Right: analysis panel */}
                        <aside className="dossier-side">
                            {a.caracteristicas && a.caracteristicas.length > 0 && (
                                <div className="hud-border dossier-panel">
                                    <span className="dossier-label">Características</span>
                                    <ul className="dossier-tags">
                                        {a.caracteristicas.map(c => <li key={c.id}>{c.nombre}</li>)}
                                    </ul>
                                </div>
                            )}
                        </aside>
                    </div>
                )
            })()}
        </section>
    )
}