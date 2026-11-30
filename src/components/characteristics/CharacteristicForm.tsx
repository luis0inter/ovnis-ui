import CharacteristicsAlert from "./CharacteristicsAlert.tsx";
import { useRef, useEffect } from "react";
type FormMode = 'create' | 'edit';

interface CharacteristicFormProps {
    mode: FormMode;
    characteristicId?: number;
    value: string;
    error: string;
    pending: boolean;
    onChange: (value: string) => void;
    onSubmit: () => void;
    onCancel: () => void;

}

export default function CharacteristicForm({
                                               mode,
                                               characteristicId,
                                               value,
                                               error,
                                               pending,
                                               onChange,
                                               onSubmit,
                                               onCancel
                                           }: CharacteristicFormProps) {
    const isEditing = mode === 'edit';
    const title = isEditing
        ? 'Editar característica' : 'Añadir característica';
    const submitLabel = isEditing
        ? 'Guardar cambios' : 'Añadir característica';
    const pendingLabel = isEditing
        ? 'Guardando...' : 'Añadiendo...';
    const dialogRef = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        dialogRef.current?.showModal();
    }, []);

    return (
        <dialog ref={dialogRef} className="characteristic-form"
                onCancel={(event) => {
                    event.preventDefault();
                    if (!pending) onCancel();
                }}>
            <h2>{title}</h2>
            {isEditing && characteristicId !== undefined && (
                <p className="characteristic-id">ID: {characteristicId}</p>
            )}
            <label htmlFor="characteristic-name">Nombre</label>
            <input
                id="characteristic-name"
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={pending}
            />
            <CharacteristicsAlert message={error} variant="error"/>
            <div className="characteristic-form-actions">
                <button type="button" className="characteristic-button characteristic-button--secondary"
                        onClick={onCancel} disabled={pending}>
                    Cancelar
                </button>
                <button type="button" className="characteristic-button characteristic-button--primary"
                        onClick={onSubmit} disabled={pending || !value.trim()}>
                    {pending ? pendingLabel : submitLabel}
                </button>
            </div>


        </dialog>
    );
}