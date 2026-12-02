import {
    Component,
    lazy,
    Suspense,
    useEffect,
    useRef,
    useState,
    type ReactNode
} from 'react'

import type { GlobeMethods } from 'react-globe.gl'

import {
    Globe as GlobeIcon,
    Plus,
    Minus,
    Play,
    Pause,
    RotateCcw,
    ChevronLeft,
    ChevronRight
} from 'lucide-react'

import '../../styles/SightingGlobe.css'
import { readGlobePreferences } from '../../utils/globePreferences.ts'

const Globe = lazy(() => import('react-globe.gl'))

const EARTH_TEXTURE =
    `${import.meta.env.BASE_URL}textures/earth-night.jpg`

const INITIAL_VIEW = {
    lat: 25,
    lng: -105,
    altitude: 2.5
}

// Fallback when the 3D visualization is unavailable.
function GlobeFallback() {
    return (
        <div className="sg-fallback" role="status">
            <GlobeIcon size={100} aria-hidden="true" />

            <p>Visualización orbital no disponible.</p>

            <span>
                Puedes seguir explorando el listado de avistamientos.
            </span>
        </div>
    )
}

// Prevent rendering errors from breaking the entire page.
class GlobeErrorBoundary extends Component<
    { children: ReactNode },
    { failed: boolean }
> {
    state = { failed: false }

    static getDerivedStateFromError() {
        return { failed: true }
    }

    componentDidCatch(error: Error) {
        console.error('[Globe] Rendering error:', error)
    }

    render() {
        return this.state.failed
            ? <GlobeFallback />
            : this.props.children
    }
}
function GlobeViewer() {
    const containerRef = useRef<HTMLDivElement>(null)

    const globeRef =
        useRef<GlobeMethods | undefined>(undefined)

    const [size, setSize] = useState({
        width: 0,
        height: 0
    })

    const [availability, setAvailability] = useState<
        'loading' | 'available' | 'unavailable'
    >('loading')

    const [ready, setReady] = useState(false)
    const [globePreferences] = useState(() => readGlobePreferences())
    const [rotating, setRotating] = useState(() =>
        globePreferences.autoRotate
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )

    // Verify WebGL support and texture availability.
    // Verify texture availability.
    useEffect(() => {
        let cancelled = false
        const image = new Image()



        image.onload = () => {
            if (cancelled) return

            setAvailability('available')
        }

        image.onerror = () => {
            if (cancelled) return

            console.error('[Globe] Failed to load Earth texture')
            setAvailability('unavailable')
        }

        image.src = EARTH_TEXTURE

        return () => {
            cancelled = true
            image.onload = null
            image.onerror = null
        }
    }, [])

    // Keep the globe responsive.
    // Keep the globe responsive.
    useEffect(() => {
        const container = containerRef.current

        if (!container) return

        const observer = new ResizeObserver(entries => {
            const entry = entries[0]

            if (!entry) return

            const { width, height } = entry.contentRect

            setSize({
                width: Math.floor(width),
                height: Math.floor(height)
            })
        })

        observer.observe(container)

        return () => observer.disconnect()
    }, [])

    // Configure the initial camera position.
    useEffect(() => {
        if (!ready || !globeRef.current) return

        const globe = globeRef.current
        const controls = globe.controls()

        controls.enableZoom = true
        controls.enablePan = false
        controls.autoRotateSpeed = 0.4

        globe.pointOfView(INITIAL_VIEW, 0)

    }, [ready])

    // Synchronize automatic rotation.
    useEffect(() => {
        if (!ready || !globeRef.current) return

        globeRef.current.controls().autoRotate = rotating

    }, [ready, rotating])

    function transitionDuration() {
        return window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches ? 0 : 500
    }

    function handleZoom(direction: 'in' | 'out') {
        const globe = globeRef.current

        if (!globe || !ready) return

        const current = globe.pointOfView()

        const altitude = direction === 'in'
            ? current.altitude * 0.8
            : current.altitude * 1.25

        globe.pointOfView(
            {
                ...current,
                altitude: Math.max(
                    0.5,
                    Math.min(5, altitude)
                )
            },
            transitionDuration()
        )
    }

    function handleRotate(direction: 'left' | 'right') {
        const globe = globeRef.current

        if (!globe || !ready) return

        setRotating(false)

        const current = globe.pointOfView()

        globe.pointOfView(
            {
                ...current,
                lng: current.lng +
                    (direction === 'left' ? -30 : 30)
            },
            transitionDuration()
        )
    }

    function handleReset() {
        if (!globeRef.current || !ready) return

        setRotating(false)

        globeRef.current.pointOfView(
            INITIAL_VIEW,
            transitionDuration()
        )
    }

    return (
        <>
            <div
                className="sg-stage"
                ref={containerRef}
            >
                {availability === 'unavailable' && (
                    <GlobeFallback />
                )}

                {availability === 'loading' && (
                    <div className="sg-loading" role="status">
                        Inicializando visualización orbital…
                    </div>
                )}

                {availability === 'available' &&
                    size.width > 0 &&
                    size.height > 0 && (
                        <Suspense fallback={
                            <div
                                className="sg-loading"
                                role="status"
                            >
                                Cargando planeta…
                            </div>
                        }>
                            <Globe
                                ref={globeRef}
                                width={size.width}
                                height={size.height}
                                globeImageUrl={EARTH_TEXTURE}
                                backgroundColor="rgba(0,0,0,0)"
                                showAtmosphere={true}
                                atmosphereColor="#67e8f9"
                                atmosphereAltitude={0.12}
                                showGraticules={false}
                                animateIn={false}
                                onGlobeReady={() => setReady(true)}
                            />
                        </Suspense>
                    )}
            </div>

            {ready && (
                <div
                    className="sg-controls"
                    role="group"
                    aria-label="Controles del planeta"
                >
                    <button
                        type="button"
                        aria-label="Girar a la izquierda"
                        title="Girar a la izquierda"
                        onClick={() => handleRotate('left')}
                    >
                        <ChevronLeft size={19} aria-hidden="true" />
                    </button>

                    <button
                        type="button"
                        aria-label="Girar a la derecha"
                        title="Girar a la derecha"
                        onClick={() => handleRotate('right')}
                    >
                        <ChevronRight size={19} aria-hidden="true" />
                    </button>

                    <button
                        type="button"
                        aria-label="Acercar planeta"
                        title="Acercar"
                        onClick={() => handleZoom('in')}
                    >
                        <Plus size={19} aria-hidden="true" />
                    </button>

                    <button
                        type="button"
                        aria-label="Alejar planeta"
                        title="Alejar"
                        onClick={() => handleZoom('out')}
                    >
                        <Minus size={19} aria-hidden="true" />
                    </button>

                    <button
                        type="button"
                        aria-label="Restablecer posición"
                        title="Restablecer posición"
                        onClick={handleReset}
                    >
                        <RotateCcw size={19} aria-hidden="true" />
                    </button>

                    <button
                        type="button"
                        aria-label="Rotación automática"
                        aria-pressed={rotating}
                        title={
                            rotating
                                ? 'Pausar rotación'
                                : 'Iniciar rotación'
                        }
                        onClick={() =>
                            setRotating(previous => !previous)
                        }
                    >
                        {rotating
                            ? <Pause size={19} aria-hidden="true" />
                            : <Play size={19} aria-hidden="true" />}
                    </button>
                </div>
            )}
        </>
    )
}

export default function SightingGlobe() {
    const [showInstructions] = useState(
        () => readGlobePreferences().showInstructions
    )

    return (
        <section
            className="sighting-globe"
            aria-labelledby="sg-title"
        >
            <header className="sg-header">
                <div>
                    <span className="sg-eyebrow">
                        GLOBAL OBSERVATION ARCHIVE
                    </span>

                    <h1 id="sg-title">Avistamientos</h1>

                    <p>
                        Explora la Tierra desde una perspectiva orbital.
                    </p>
                </div>

                <span className="sg-indicator">
                    <span aria-hidden="true" />
                    ORBITAL VIEW
                </span>
            </header>

            <GlobeErrorBoundary>
                <GlobeViewer />
            </GlobeErrorBoundary>

            <footer className="sg-footer">
                {showInstructions && (
                    <span>
                        ARRASTRA PARA GIRAR · SCROLL PARA ACERCAR
                    </span>
                )}

                <span>
                    Visualización ilustrativa.
                    No representa ubicaciones de avistamientos.
                </span>
            </footer>
        </section>
    )
}