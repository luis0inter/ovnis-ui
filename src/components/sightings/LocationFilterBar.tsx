interface LocationFilterBarProps {
    ciudad: string
    region: string
    ciudades: string[]
    regiones: string[]
    onCiudadChange: (value: string) => void
    onRegionChange: (value: string) => void
    onClear: () => void
}

// Ciudad/región filter (HU-014, SCRUM-63/64) for the public Sightings list.
export default function LocationFilterBar({
    ciudad,
    region,
    ciudades,
    regiones,
    onCiudadChange,
    onRegionChange,
    onClear,
}: LocationFilterBarProps) {
    const hasActiveFilter = Boolean(ciudad || region)

    return (
        <div className="uh-filters" role="group" aria-label="Filtrar por ubicación">
            <label className="uh-filter">
                <span>Ciudad</span>
                <select value={ciudad} onChange={e => onCiudadChange(e.target.value)}>
                    <option value="">Todas</option>
                    {ciudades.map(c => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
            </label>
            <label className="uh-filter">
                <span>Región</span>
                <select value={region} onChange={e => onRegionChange(e.target.value)}>
                    <option value="">Todas</option>
                    {regiones.map(r => (
                        <option key={r} value={r}>{r}</option>
                    ))}
                </select>
            </label>
            {hasActiveFilter && (
                <button type="button" className="uh-filter-clear" onClick={onClear}>
                    Limpiar filtro
                </button>
            )}
        </div>
    )
}
