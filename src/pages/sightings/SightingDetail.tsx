import { useEffect, useState } from 'react'
import { useLocation, useParams, useNavigate } from 'react-router'
import type { Sighting } from '../../types.ts'
import { getSightingById, deleteSighting } from '../../services/sightnings.ts'
import { useAuth } from '../../auth/AuthContext.tsx'
import '../../styles/SightingDetail.css'
import ConfirmationDialog from '../../components/common/ConfirmationDialog.tsx'
import DossierTopBar from '../../components/sightings/DossierTopBar.tsx'
import DossierInfo from '../../components/sightings/DossierInfo.tsx'
import DossierMedia from '../../components/sightings/DossierMedia.tsx'
import DossierCharacteristics from '../../components/sightings/DossierCharacteristics.tsx'

type State =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'notFound' }
    | { status: 'loaded'; avistamiento: Sighting }

const LIST_ROUTE = '/sightings'

export default function SightingDetail() {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState('')
    const [state, setState] = useState<State>({ status: 'loading' })
    const [attempt, setAttempt] = useState(0)
    const { id } = useParams()
    const { user, authFetch } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const fromProfile = (location.state as { from?: string } | null)?.from === '/profile'
    const isOwner = user !== null &&
        state.status === 'loaded' && user.username === state.avistamiento.creator
    const canEdit = isOwner && user?.role === 'USER'
    const canDelete = isOwner && user?.role === 'USER'

    useEffect(() => {
        if (!id) return
        let cancelled = false
        setState({ status: 'loading' })
        getSightingById(id)
            .then(a => {
                if (!cancelled) setState(a ? { status: 'loaded', avistamiento: a } : { status: 'notFound' })
            })
            .catch((err: Error) => {
                if (!cancelled) setState({ status: 'error', message: err.message })
            })
        return () => {
            cancelled = true
        }
    }, [id, attempt])

    function handleOpenDelete() {
        if (deleting || !canDelete) return
        setDeleteError('')
        setShowDeleteDialog(true)
    }

    async function handleConfirmDelete() {
        if (
            !id ||
            !canDelete ||
            deleting ||
            !showDeleteDialog ||
            state.status !== 'loaded' ||
            String(state.avistamiento.id) !== id
        ) return

        setDeleteError('')
        setDeleting(true)

        try {
            await deleteSighting(id, authFetch)
            setShowDeleteDialog(false)
            navigate(fromProfile ? '/profile' : LIST_ROUTE, { replace: true })
        } catch (err: unknown) {
            setDeleteError(
                err instanceof Error
                    ? err.message
                    : 'No se pudo eliminar el avistamiento.'
            )
        } finally {
            setDeleting(false)
        }
    }

    function handleCancelDelete() {
        if (deleting) return
        setDeleteError('')
        setShowDeleteDialog(false)
        if (fromProfile) navigate('/profile', { replace: true })
    }

    return (
        <section className="dossier">
            <DossierTopBar
                backTo={fromProfile ? '/profile' : LIST_ROUTE}
                backLabel={fromProfile ? 'Volver al perfil' : 'Volver a avistamientos'}
                user={user}
            />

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
                        {canDelete && showDeleteDialog && (
                            <ConfirmationDialog
                                title="Eliminar avistamiento"
                                pending={deleting}
                                onCancel={handleCancelDelete}
                                message="Estas apunto de eliminar el siguiente avistamiento:"
                                description="Esta acción es permanente y no se puede deshacer"
                                confirmLabel="Eliminar avistamiento"
                                onConfirm={handleConfirmDelete}
                                error={deleteError}
                                itemName={a.title ?? 'Untitled Sighting'}
                                pendingLabel="Eliminando avistamiento..."
                            />
                        )}

                        <DossierInfo
                            sighting={a}
                            canEdit={canEdit}
                            canDelete={canDelete}
                            deleting={deleting}
                            fromProfile={fromProfile}
                            onOpenDelete={handleOpenDelete}
                        />
                        <DossierMedia fotoUrl={a.fotoUrl} sightingId={a.id} />
                        <DossierCharacteristics caracteristicas={a.caracteristicas} />
                    </div>
                )
            })()}
        </section>
    )
}
