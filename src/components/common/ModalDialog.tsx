import { useEffect, useId, useRef, type ReactNode } from "react";
import "../../styles/ModalDialog.css";
interface ModalDialogProps {
    title: ReactNode;
    children: ReactNode;
    pending: boolean;
    onCancel: () => void;
    className?: string;
}
export default function ModalDialog({title, children, pending, onCancel, className = ""}: ModalDialogProps){
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const previouslyFocused = document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;

        if (!dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog.open) dialog.close();
            if (previouslyFocused?.isConnected) {
                previouslyFocused.focus();
            }
        };
    }, []);
    return(
        <dialog
            ref={dialogRef}
            className={["modal-dialog", className].filter(Boolean).join(" ")}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                if (!pending) onCancel();
            }}>
            <h2 id={titleId}>{title}</h2>
            {children}
        </dialog>
    );
}