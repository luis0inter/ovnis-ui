import { useEffect, useRef } from "react";
import ModalDialog from "./ModalDialog.tsx";
import { AlertCircle, Trash2 } from "lucide-react";

interface ConfirmationDialogProps {
    title: string;
    message: string;
    itemName: string;
    description?: string;
    confirmLabel: string;
    pendingLabel: string;
    pending: boolean;
    error: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmationDialog({
    title,
    message,
    itemName,
    description,
    confirmLabel,
    pendingLabel,
    pending,
    error,
    onConfirm,
    onCancel
}: ConfirmationDialogProps) {
    const cancelButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (pending) return;
        const frame = window.requestAnimationFrame(() => cancelButtonRef.current?.focus());
        return () => window.cancelAnimationFrame(frame);
    }, [pending]);

    return (
        <ModalDialog
            title={
                <span className="confirmation-title">
                    <span className="confirmation-icon">
                        <Trash2 size={22} aria-hidden="true" />
                    </span>
                    <span>{title}</span>
                </span>
            }
            className="confirmation-dialog"
            pending={pending}
            onCancel={onCancel}
        >
            <p className="confirmation-message">{message}</p>
            <strong className="confirmation-item">{itemName}</strong>

            {description && (
                <p className="confirmation-description">{description}</p>
            )}

            {error && (
                <p className="characteristic-error" role="alert">
                    <AlertCircle size={18} aria-hidden="true" />
                    {error}
                </p>
            )}

            <div className="characteristic-form-actions">
                <button
                    ref={cancelButtonRef}
                    type="button"
                    className="characteristic-button characteristic-button--secondary"
                    onClick={onCancel}
                    disabled={pending}
                >
                    Cancelar
                </button>
                <button
                    type="button"
                    className="characteristic-button characteristic-button--danger"
                    onClick={onConfirm}
                    disabled={pending}
                >
                    {pending ? pendingLabel : confirmLabel}
                </button>
            </div>
        </ModalDialog>
    );
}