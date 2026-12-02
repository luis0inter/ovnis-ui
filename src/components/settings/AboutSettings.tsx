import { ArrowRight, Info } from 'lucide-react'
import { Link } from 'react-router'

export default function AboutSettings() {
    return (
        <section className="settings-panel settings-panel--about" aria-labelledby="settings-about-title">
            <div className="settings-panel-heading">
                <span className="settings-panel-icon"><Info size={20} aria-hidden="true" /></span>
                <div>
                    <span className="settings-panel-index">04 / ACERCA DE</span>
                    <h2 id="settings-about-title">Acerca de OVNIS</h2>
                </div>
            </div>

            <div className="settings-about-copy">
                <strong>OVNIS</strong>
                <span>Global Observation Archive</span>
                <p>
                    OVNIS es una plataforma dedicada al registro, consulta y documentación de fenómenos
                    aéreos no identificados, promoviendo la observación y el intercambio de información
                    dentro de la comunidad.
                </p>
            </div>

            <Link className="settings-action settings-action--secondary" to="/sightings">
                Explorar avistamientos <ArrowRight size={16} aria-hidden="true" />
            </Link>
        </section>
    )
}

