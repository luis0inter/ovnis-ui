import { useEffect, useState } from 'react'
import type { Sighting } from '../../types.ts'
import { getSightings } from '../../services/sightnings.ts'
import { useAuth } from '../../auth/AuthContext.tsx'
import SightingsHeaderActions from '../../components/sightings/SightingsHeaderActions.tsx'
import LocationFilterBar from '../../components/sightings/LocationFilterBar.tsx'
import SightingCard from '../../components/sightings/SightingCard.tsx'
import '../../styles/UserHome.css'
import '../../styles/Sightings.css'

type ListState =
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'loaded'; items: Sighting[] }

interface LocationOptions {
    ciudades: string[]
    regiones: string[]
}

function uniqueSorted(values: Array<string | null>): string[] {
    return Array.from(new Set(values.filter((v): v is string => Boolean(v && v.trim()))))
        .sort((a, b) => a.localeCompare(b, 'es'))
}

export default function SightingsPage() {
    const [state, setState] = useState<ListState>({ status: 'loading' })
    const [attempt, setAttempt] = useState(0);
    const { user } = useAuth();

    // HU-014 (SCRUM-63/64): el backend hace match exacto por ciudad/región, así que las
    // opciones del selector salen de la primera carga sin filtrar (y no se recalculan
    // después, para que ambos selects sigan mostrando todas las ubicaciones conocidas).
    const [locationOptions, setLocationOptions] = useState<LocationOptions | null>(null)
    const [ciudad, setCiudad] = useState('')
    const [region, setRegion] = useState('')

    useEffect(() => {
        let cancelled = false
        setState({ status: 'loading' })
        getSightings({ ciudad: ciudad || undefined, region: region || undefined })
            .then(items => {
                if (cancelled) return
                setState({ status: 'loaded', items })
                setLocationOptions(prev => prev ?? {
                    ciudades: uniqueSorted(items.map(i => i.ciudad)),
                    regiones: uniqueSorted(items.map(i => i.region)),
                })
            })
            .catch((err: Error) => { if (!cancelled) setState({ status: 'error', message: err.message }) })
        return () => { cancelled = true }
    }, [attempt, ciudad, region])

    const hasActiveFilter = Boolean(ciudad || region)

    return (
        <>
            <div className="user-home">
                <main>
                    <section className="uh-hero" aria-labelledby="uh-title">
                        <div className="uh-sky" aria-hidden="true">
                            <div className="uh-orbit uh-orbit-one"/>
                            <div className="uh-orbit uh-orbit-two"/>
                            <div className="uh-ufo"><span/></div>
                            <div className="uh-planet"/>
                        </div>

                        <div className="uh-hero-content">
                            <h1 id="uh-title"><br/><em>Avistamientos</em></h1>
                        </div>
                    </section>

                    <section className="uh-discovery" aria-labelledby="uh-discovery-title">
                        <div className="uh-section-heading">
                            <div>
                                <span className="uh-eyebrow">RED DE OBSERVACIÓN</span>
                                <h2 id="uh-discovery-title">Avistamientos reportados</h2>
                                <p>Reportes públicos compartidos por la comunidad.</p>
                            </div>
                            <div className="uh-section-actions">
                                <span className="uh-section-coordinate">OBSERVA · DOCUMENTA · COMPARTE</span>
                                <SightingsHeaderActions role={user?.role} />
                            </div>
                        </div>

                        <LocationFilterBar
                            ciudad={ciudad}
                            region={region}
                            ciudades={locationOptions?.ciudades ?? []}
                            regiones={locationOptions?.regiones ?? []}
                            onCiudadChange={setCiudad}
                            onRegionChange={setRegion}
                            onClear={() => { setCiudad(''); setRegion('') }}
                        />

                        {state.status === 'loading' && (
                            <p className="uh-sightings-status" role="status">Cargando avistamientos…</p>
                        )}

                        {state.status === 'error' && (
                            <div className="uh-sightings-status uh-sightings-status-error" role="alert">
                                <p>{state.message}</p>
                                <button type="button" className="uh-secondary-action" onClick={() => setAttempt(n => n + 1)}>
                                    Reintentar
                                </button>
                            </div>
                        )}

                        {state.status === 'loaded' && state.items.length === 0 && (
                            <p className="uh-sightings-status">
                                {hasActiveFilter
                                    ? 'No hay avistamientos para esa ubicación.'
                                    : 'Aún no hay avistamientos públicos.'}
                            </p>
                        )}

                        {state.status === 'loaded' && state.items.length > 0 && (
                            <div className="uh-sighting-grid">
                                {state.items.map(sighting => (
                                    <SightingCard sighting={sighting} key={sighting.id} />
                                ))}
                            </div>
                        )}
                    </section>
                </main>

                <footer className="uh-footer">
                    <span>© {new Date().getFullYear()} OVNIS — Registro de fenómenos aéreos</span>
                    <span>ARCHIVO DE OBSERVACIÓN <i>///</i> CIELOS SIN FRONTERAS</span>
                </footer>
            </div>
        </>
    )
}
