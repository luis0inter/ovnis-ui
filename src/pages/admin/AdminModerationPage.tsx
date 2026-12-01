import { useEffect, useRef, useState } from 'react'
import {
    ShieldCheck,
    RefreshCw,
    EyeOff,
    Trash2,
    CheckCircle,
    Flag
} from 'lucide-react'

import { useAuth } from '../../auth/AuthContext.tsx'
import type { ContentReport } from '../../types.ts'


import {
    getPendingReports,
    markReportReviewed,
    setSightingVisibility,
    deleteSightingAsAdmin,
    deleteCommentAsAdmin
} from '../../services/moderation.ts'

import ConfirmationDialog from '../../components/common/ConfirmationDialog.tsx'
import '../../styles/AdminModerationPage.css'

type ModerationAction = 'review' | 'hide' | 'delete'

interface SelectedAction {
    report: ContentReport
    action: ModerationAction
}

const ACTION_LABELS = {
    review: {
        title: 'Marcar como revisado',
        message: '¿Deseas marcar este reporte como revisado?',
        description: 'El reporte dejará de aparecer entre los pendientes.',
        confirmLabel: 'Marcar como revisado',
        pendingLabel: 'Revisando…'
    },
    hide: {
        title: 'Ocultar avistamiento',
        message: '¿Deseas ocultar el siguiente avistamiento?',
        description: 'El avistamiento dejará de mostrarse públicamente.',
        confirmLabel: 'Ocultar avistamiento',
        pendingLabel: 'Ocultando…'
    },
    delete: {
        title: 'Eliminar contenido',
        message: '¿Deseas eliminar el siguiente contenido?',
        description: 'Esta acción es permanente y no se puede deshacer.',
        confirmLabel: 'Eliminar contenido',
        pendingLabel: 'Eliminando…'
    }
}

export default function AdminModerationPage() {
    const { authFetch } = useAuth()

    const [reports, setReports] = useState<ContentReport[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [selectedAction, setSelectedAction] =
        useState<SelectedAction | null>(null)

    const [pending, setPending] = useState(false)
    const [actionError, setActionError] = useState('')
    const [revision, setRevision] = useState(0)

    const requestGuard = useRef(false)

    const isBusy = loading || pending || selectedAction !== null

    // Load pending reports.
    useEffect(() => {
        let cancelled = false

        setLoading(true)
        setError('')

        getPendingReports(authFetch)
            .then(items => {
                if (!cancelled) {
                    setReports(items)
                }
            })
            .catch((err: unknown) => {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'No se pudieron cargar los reportes.'
                    )
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false)
                }
            })

        return () => {
            cancelled = true
        }
    }, [authFetch, revision])

    function handleRefresh() {
        if (isBusy || requestGuard.current) return

        setSuccess('')
        setLoading(true)
        setRevision(previous => previous + 1)
    }

    function handleOpenAction(
        report: ContentReport,
        action: ModerationAction
    ) {
        if (isBusy || requestGuard.current) return

        if (
            action === 'hide' &&
            report.tipoContenido !== 'AVISTAMIENTO'
        ) return

        setActionError('')
        setSuccess('')
        setSelectedAction({ report, action })
    }

    function handleCancelAction() {
        if (pending || requestGuard.current) return

        setSelectedAction(null)
        setActionError('')
    }

    async function handleConfirmAction() {
        if (
            !selectedAction ||
            pending ||
            loading ||
            requestGuard.current
        ) return

        const { report, action } = selectedAction

        requestGuard.current = true
        setPending(true)
        setActionError('')
        setSuccess('')

        try {
            switch (action) {
                case 'review':
                    await markReportReviewed(
                        report.id,
                        authFetch
                    )

                    setSuccess(
                        'Reporte marcado como revisado.'
                    )
                    break

                case 'hide':
                    if (
                        report.tipoContenido !== 'AVISTAMIENTO'
                    ) {
                        throw new Error(
                            'Solo se pueden ocultar avistamientos.'
                        )
                    }

                    await setSightingVisibility(
                        report.contenidoId,
                        false,
                        authFetch
                    )

                    setSuccess(
                        'Avistamiento ocultado correctamente.'
                    )
                    break

                case 'delete':
                    if (
                        report.tipoContenido === 'AVISTAMIENTO'
                    ) {
                        await deleteSightingAsAdmin(
                            report.contenidoId,
                            authFetch
                        )
                    } else if (
                        report.tipoContenido === 'COMENTARIO'
                    ) {
                        await deleteCommentAsAdmin(
                            report.contenidoId,
                            authFetch
                        )
                    } else {
                        throw new Error(
                            'Tipo de contenido no reconocido.'
                        )
                    }

                    setSuccess(
                        'Contenido eliminado correctamente.'
                    )
                    break
            }

            setSelectedAction(null)

            // Reload reports after a successful operation.
            setLoading(true)
            setRevision(previous => previous + 1)

        } catch (err: unknown) {
            setActionError(
                err instanceof Error
                    ? err.message
                    : 'Ocurrió un error inesperado.'
            )
        } finally {
            requestGuard.current = false
            setPending(false)
        }
    }

    const sightingReports = reports.filter(
        report => report.tipoContenido === 'AVISTAMIENTO'
    ).length

    const commentReports = reports.filter(
        report => report.tipoContenido === 'COMENTARIO'
    ).length

    return (
        <section className="moderation-page">
            <header className="moderation-header">
                <div>
                    <span className="moderation-eyebrow">
                        ADMINISTRATIVE CONTROL
                    </span>

                    <h1>
                        <ShieldCheck
                            size={32}
                            aria-hidden="true"
                        />
                        Panel de moderación
                    </h1>

                    <p>
                        Gestiona los reportes de contenido
                        enviados por la comunidad.
                    </p>
                </div>

                <button
                    type="button"
                    className="moderation-button"
                    onClick={handleRefresh}
                    disabled={isBusy}
                >
                    <RefreshCw
                        size={16}
                        aria-hidden="true"
                    />
                    Actualizar
                </button>
            </header>

            <div className="moderation-stats">
                <article className="moderation-stat">
                    <span>Reportes pendientes</span>
                    <strong>
                        {loading || error ? '—' : reports.length}
                    </strong>
                </article>

                <article className="moderation-stat">
                    <span>Avistamientos reportados</span>
                    <strong>
                        {loading || error ? '—' : sightingReports}
                    </strong>
                </article>

                <article className="moderation-stat">
                    <span>Comentarios reportados</span>
                    <strong>
                        {loading || error ? '—' : commentReports}
                    </strong>
                </article>
            </div>

            {success && (
                <p
                    className="moderation-success"
                    role="status"
                >
                    {success}
                </p>
            )}

            {error && (
                <p
                    className="moderation-error"
                    role="alert"
                >
                    {error}
                </p>
            )}

            {loading && (
                <p
                    className="moderation-status"
                    role="status"
                >
                    Cargando reportes…
                </p>
            )}

            {!loading && !error && reports.length === 0 && (
                <div className="moderation-empty">
                    <CheckCircle
                        size={42}
                        aria-hidden="true"
                    />

                    <h2>No hay reportes pendientes</h2>

                    <p>
                        Todo el contenido reportado ha sido
                        revisado.
                    </p>
                </div>
            )}

            {!loading && !error && reports.length > 0 && (
                <div className="moderation-list">
                    {reports.map(report => (
                        <article
                            key={report.id}
                            className="moderation-report"
                        >
                            <div className="moderation-report-top">
                                <span className="moderation-type">
                                    <Flag
                                        size={14}
                                        aria-hidden="true"
                                    />
                                    {report.tipoContenido}
                                </span>

                                <span className="moderation-id">
                                    REPORTE #{report.id}
                                </span>
                            </div>

                            <h2>
                                Contenido #{report.contenidoId}
                            </h2>

                            <p className="moderation-content">
                                {report.contenido ||
                                    'Sin descripción disponible.'}
                            </p>

                            <dl className="moderation-meta">
                                <div>
                                    <dt>Autor</dt>
                                    <dd>{report.autor}</dd>
                                </div>

                                <div>
                                    <dt>Reportado por</dt>
                                    <dd>{report.reportadoPor}</dd>
                                </div>

                                <div>
                                    <dt>Motivo</dt>
                                    <dd>{report.motivo}</dd>
                                </div>
                            </dl>

                            <div className="moderation-actions">
                                <button
                                    type="button"
                                    className="moderation-button moderation-button--review"
                                    disabled={isBusy}
                                    onClick={() =>
                                        handleOpenAction(
                                            report,
                                            'review'
                                        )
                                    }
                                >
                                    <CheckCircle
                                        size={16}
                                        aria-hidden="true"
                                    />
                                    Marcar revisado
                                </button>

                                {report.tipoContenido === 'AVISTAMIENTO' && (
                                    <button
                                        type="button"
                                        className="moderation-button moderation-button--hide"
                                        disabled={isBusy}
                                        onClick={() =>
                                            handleOpenAction(
                                                report,
                                                'hide'
                                            )
                                        }
                                    >
                                        <EyeOff
                                            size={16}
                                            aria-hidden="true"
                                        />
                                        Ocultar
                                    </button>
                                )}

                                <button
                                    type="button"
                                    className="moderation-button moderation-button--delete"
                                    disabled={isBusy}
                                    onClick={() =>
                                        handleOpenAction(
                                            report,
                                            'delete'
                                        )
                                    }
                                >
                                    <Trash2
                                        size={16}
                                        aria-hidden="true"
                                    />
                                    Eliminar
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {selectedAction && (
                <ConfirmationDialog
                    {...ACTION_LABELS[selectedAction.action]}
                    itemName={
                        `${selectedAction.report.tipoContenido} ` +
                        `#${selectedAction.report.contenidoId}`
                    }
                    pending={pending}
                    error={actionError}
                    onConfirm={handleConfirmAction}
                    onCancel={handleCancelAction}
                />
            )}
        </section>
    )
}