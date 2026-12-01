interface LocationFieldsProps {
    lugar: string
    ciudad: string
    region: string
    onLugarChange: (value: string) => void
    onCiudadChange: (value: string) => void
    onRegionChange: (value: string) => void
}

// Lugar/ciudad/región group in the Nuevo/Editar avistamiento form.
export default function LocationFields({
    lugar,
    ciudad,
    region,
    onLugarChange,
    onCiudadChange,
    onRegionChange,
}: LocationFieldsProps) {
    return (
        <div className="sf-grid">
            <div className="sf-field">
                <label className="sf-label" htmlFor="sf-lugar">Lugar</label>
                <input className="sf-input" id="sf-lugar" value={lugar} onChange={e => onLugarChange(e.target.value)} />
            </div>
            <div className="sf-field">
                <label className="sf-label" htmlFor="sf-ciudad">Ciudad</label>
                <input className="sf-input" id="sf-ciudad" value={ciudad} onChange={e => onCiudadChange(e.target.value)} />
            </div>
            <div className="sf-field">
                <label className="sf-label" htmlFor="sf-region">Región</label>
                <input className="sf-input" id="sf-region" value={region} onChange={e => onRegionChange(e.target.value)} />
            </div>
        </div>
    )
}
