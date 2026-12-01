interface DossierMediaProps {
    fotoUrl: string | null
    sightingId: number
}

// Center column of the dossier: the sighting's photo, or an empty placeholder
// when none was attached (HU-005, criterio 3).
export default function DossierMedia({ fotoUrl, sightingId }: DossierMediaProps) {
    return (
        <div className="dossier-media">
            {fotoUrl ? (
                <div className="hud-border dossier-photo">
                    <img src={fotoUrl} alt={`Fotografía del avistamiento ${sightingId}`} />
                </div>
            ) : (
                <div className="hud-border dossier-photo dossier-photo-empty">NO MEDIA ON FILE</div>
            )}
        </div>
    )
}
