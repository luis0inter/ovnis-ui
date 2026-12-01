import {Plus } from "lucide-react";
import {Link} from "react-router";

interface CharacteristicsHeaderProps{
    onCreate: () => void;
    disabled: boolean
}

export default function CharacteristicsHeader({onCreate, disabled} : CharacteristicsHeaderProps) {
    return(
        <div className="characteristics-table-header">
            <div className="characteristics-page-heading">
                <Link to="/admin/sightings" className="characteristics-back-link">
                    ← Volver a avistamientos
                </Link>
                <h1>Características</h1>
                <p>Gestiona el catálogo de clasificación de avistamientos.</p>
            </div>
            <button type="button" onClick={onCreate} disabled={disabled}
                    className="characteristic-button characteristic-button--primary create-char-button">
                <Plus size={18} aria-hidden="true" />
                Nueva característica
            </button>
        </div>
    )
}