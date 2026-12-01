import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useAuth } from '../../auth/AuthContext.tsx'
import { getCaracteristicas } from '../../services/caracteristicas.ts'
import { createSighting, getSightingById, updateSighting } from '../../services/sightnings.ts'
import LocationFields from '../../components/sightings/LocationFields.tsx'
import PhotoUrlField from '../../components/sightings/PhotoUrlField.tsx'
import CharacteristicsPicker, { type CharacteristicsState } from '../../components/sightings/CharacteristicsPicker.tsx'
import '../../styles/UserProfile.css'
import '../../styles/SightingForm.css'

type EditStatus = 'loading' | 'authorized' | 'forbidden' | 'error';
type EditCheck = {
    status: EditStatus; id: string; username: string | undefined
}
// "YYYY-MM-DDTHH:mm" in local time, used as the <input type="datetime-local"> max
// so the picker itself keeps the user from choosing a future date.
function toDatetimeLocalMax() {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

// The backend's fechaHora comes back as "2026-10-20T22:42:00" (no timezone, matching
// what <input type="datetime-local"> expects) — just drop the seconds.
function toDatetimeLocalValue(fechaHora: string) {
    return fechaHora.slice(0, 16)
}

export default function SightingForm() {
    const { id } = useParams()
    const isEdit = Boolean(id)
    const navigate = useNavigate()
    const location = useLocation()
    const fromProfile = (location.state as { from?: string } | null)?.from === '/profile'
    const { authFetch, user} = useAuth()
    const maxDate = useMemo(toDatetimeLocalMax, [])

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [lugar, setLugar] = useState('')
    const [ciudad, setCiudad] = useState('')
    const [region, setRegion] = useState('')
    const [fechaHora, setFechaHora] = useState('')
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
    const [fotoUrl, setFotoUrl] = useState('')
    const [photoFailed, setPhotoFailed] = useState(false)
    const [characteristics, setCharacteristics] = useState<CharacteristicsState>({ status: 'loading' })
    const [editCheck, setEditCheck] = useState<EditCheck | null>(null);
    const [prefillNotice, setPrefillNotice] = useState('')
    const [submitError, setSubmitError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const username = user?.username;
    const currentEditStatus = editCheck && editCheck.id === id &&
    editCheck.username === username ? editCheck.status : 'loading'
    // Same catalog loaded for both Nuevo and Editar (HU-032, criterios 1 y 2): only
    // characteristics the admin keeps active are offered (SCRUM-34).
    useEffect(() => {
        let cancelled = false
        getCaracteristicas()
            .then(items => { if (!cancelled) setCharacteristics({ status: 'loaded', items }) })
            .catch((err: Error) => { if (!cancelled) setCharacteristics({ status: 'error', message: err.message }) })
        return () => { cancelled = true }
    }, [])

    // HU-026 (SCRUM-78/79): prefill the full sighting when editing. This only became
    // possible once the `Sighting` type was fixed to match the backend (SCRUM-64/76) —
    // getSightingById now returns the real record instead of mock data.
    useEffect(() => {
        if (!id) return
        const mark = (status: EditStatus) =>
            setEditCheck({status,id,username})
        let cancelled = false
        mark('loading')
        setPrefillNotice('')
        getSightingById(id)
            .then(sighting => {
                if (cancelled) return
                if (!sighting) {
                    setPrefillNotice('No se pudo cargar este avistamiento para editarlo. Puede que ya no esté disponible.')
                    mark('error')
                    return
                }
                if(!username || username !== sighting.creator){
                    setPrefillNotice('No tienes permiso para cargar este avistamiento.')
                    mark('forbidden')
                    return
                }
                setTitle(sighting.title ?? '')
                setDescription(sighting.description ?? '')
                setLugar(sighting.lugar ?? '')
                setCiudad(sighting.ciudad ?? '')
                setRegion(sighting.region ?? '')
                setFechaHora(sighting.fechaHora
                    ? toDatetimeLocalValue(sighting.fechaHora)
                    : '')
                setSelectedIds(new Set(sighting.caracteristicas.map(c => c.id)))
                setFotoUrl(sighting.fotoUrl ?? '')
                setPhotoFailed(false)
                mark('authorized')
            })
            .catch((err: Error) => {
                if (cancelled)return
                setPrefillNotice(`No se pudieron cargar los datos existentes: ${err.message}`)
                mark('error')
            })
        return () => { cancelled = true }
    }, [id, username])

    function toggleCharacteristic(charId: number) {
        setSelectedIds(prev => {
            const next = new Set(prev)
            if (next.has(charId)) next.delete(charId)
            else next.add(charId)
            return next
        })
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setSubmitError('')
        if(isEdit && currentEditStatus !== 'authorized') return
        const missing: string[] = []
        if (!title.trim()) missing.push('Título')
        if (!description.trim()) missing.push('Descripción')
        if (!lugar.trim()) missing.push('Lugar')
        if (!ciudad.trim()) missing.push('Ciudad')
        if (!region.trim()) missing.push('Región')
        if (!fechaHora) missing.push('Fecha y hora')
        if (missing.length > 0) {
            setSubmitError(`Faltan campos: ${missing.join(', ')}`)
            return
        }
        if (new Date(fechaHora).getTime() > Date.now()) {
            setSubmitError('La fecha del avistamiento no puede ser futura.')
            return
        }
        // HU-032, criterio 3: no se puede publicar sin al menos una característica.
        if (selectedIds.size === 0) {
            setSubmitError('Selecciona al menos una característica.')
            return
        }

        const payload = {
            title: title.trim(),
            description: description.trim(),
            lugar: lugar.trim(),
            ciudad: ciudad.trim(),
            region: region.trim(),
            // datetime-local gives "YYYY-MM-DDTHH:mm" (no seconds); the backend's
            // LocalDateTime deserializer expects seconds.
            fechaHora: fechaHora.length === 16 ? `${fechaHora}:00` : fechaHora,
            caracteristicasIds: Array.from(selectedIds),
            // HU-005, criterio 1: la fotografía es opcional — solo se envía si el usuario puso una.
            fotoUrl: fotoUrl.trim() || undefined,
        }

        try {
            setSubmitting(true)
            // HU-006 (SCRUM-29/30): el avistamiento queda visible de inmediato (sin
            // aprobación, SCRUM-31 ya lo crea así), así que podemos ir directo a su
            // propio detalle en vez de dejar al usuario buscarlo en el listado.
            const result = isEdit && id
                ? await updateSighting(id, payload, authFetch)
                : await createSighting(payload, authFetch)
            navigate(fromProfile ? '/profile' : `/sightings/${result.id}`)
        } catch (err) {
            setSubmitError((err as Error).message)
            setSubmitting(false)
        }
    }
    if(isEdit && currentEditStatus === 'loading') return (
        <main className="ov-profile sf-form" id="contenido">
            <p className="sf-loading" role="status" aria-live="polite">
                <span className="sf-loading-dot" aria-hidden="true" />
                Cargando avistamiento…
            </p>
        </main>
    )
    if(isEdit && (currentEditStatus === 'forbidden' || currentEditStatus === 'error'))
        return <div className="ov-profile"><p role="alert">{prefillNotice}</p><Link to={fromProfile ? '/profile' : '/sightings'}>{fromProfile ? 'Volver al perfil' : 'Volver a avistamientos'}</Link></div>
    return (

        <main className="ov-profile sf-form" id="contenido">

            <div className="ov-profile__intro">
                <span className="ov-profile__eyebrow">// {isEdit ? 'EDITAR REGISTRO' : 'NUEVO REGISTRO'}</span>
                <h1>{isEdit ? 'Editar avistamiento' : 'Nuevo avistamiento'}</h1>
                <p>{isEdit ? 'Actualiza los datos de tu reporte.' : 'Comparte un nuevo reporte con la red de observación.'}</p>
            </div>

            <form className="ov-profile__panel sf-panel" onSubmit={handleSubmit} noValidate>
                {prefillNotice && <p className="ov-profile__error" role="alert">{prefillNotice}</p>}

                <div className="sf-field">
                    <label className="sf-label" htmlFor="sf-title">Título</label>
                    <input
                        className="sf-input"
                        id="sf-title"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        maxLength={100}
                    />
                </div>

                <div className="sf-field">
                    <label className="sf-label" htmlFor="sf-description">Descripción</label>
                    <textarea
                        className="sf-input sf-textarea"
                        id="sf-description"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        maxLength={500}
                        rows={4}
                    />
                </div>

                <LocationFields
                    lugar={lugar}
                    ciudad={ciudad}
                    region={region}
                    onLugarChange={setLugar}
                    onCiudadChange={setCiudad}
                    onRegionChange={setRegion}
                />

                <div className="sf-field">
                    <label className="sf-label" htmlFor="sf-fecha">Fecha y hora del avistamiento</label>
                    <input
                        className="sf-input"
                        id="sf-fecha"
                        type="datetime-local"
                        value={fechaHora}
                        max={maxDate}
                        onChange={e => setFechaHora(e.target.value)}
                    />
                </div>

                <PhotoUrlField
                    value={fotoUrl}
                    failed={photoFailed}
                    onChange={value => { setFotoUrl(value); setPhotoFailed(false) }}
                    onPreviewError={() => setPhotoFailed(true)}
                />

                <CharacteristicsPicker
                    state={characteristics}
                    selectedIds={selectedIds}
                    onToggle={toggleCharacteristic}
                />

                {submitError && <p className="ov-profile__error" role="alert">{submitError}</p>}

                <div className="sf-actions">
                    <Link
                        to={fromProfile ? '/profile' : (id ? `/sightings/${id}` : '/sightings')}
                        className="sf-cancel"
                    >
                        Cancelar
                    </Link>
                    <button className="sf-submit" type="submit" disabled={submitting || selectedIds.size === 0}>
                        {submitting ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Publicar avistamiento'}
                    </button>
                </div>
            </form>
        </main>
    )
}
