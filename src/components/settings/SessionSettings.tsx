import { useState } from 'react'
import { useNavigate } from 'react-router'
import { LogOut, LockKeyhole } from 'lucide-react'
import { useAuth } from '../../auth/AuthContext.tsx'
import ConfirmationDialog from '../common/ConfirmationDialog.tsx'

export default function SessionSettings() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [showConfirmation, setShowConfirmation] = useState(false)

    function handleConfirmLogout() {
        logout()
        setShowConfirmation(false)
        navigate('/login', { replace: true })
    }

    return (
        <>
            <section className="settings-panel" aria-labelledby="settings-security-title">
                <div className="settings-panel-heading">
                    <span className="settings-panel-icon"><LockKeyhole size={20} aria-hidden="true" /></span>
                    <div>
                        <span className="settings-panel-index">03 / ACCESO</span>
                        <h2 id="settings-security-title">Seguridad y sesión</h2>
                    </div>
                </div>

                <p className="settings-panel-description">
                    Finaliza de forma segura la sesión activa en este navegador.
                </p>

                <button
                    type="button"
                    className="settings-action settings-action--danger"
                    onClick={() => setShowConfirmation(true)}
                >
                    <LogOut size={16} aria-hidden="true" /> Cerrar sesión
                </button>
            </section>

            {showConfirmation && (
                <ConfirmationDialog
                    title="Cerrar sesión"
                    message="¿Quieres finalizar tu sesión actual?"
                    itemName={user?.username ?? 'Cuenta OVNIS'}
                    description="Necesitarás iniciar sesión nuevamente para acceder a las funciones protegidas."
                    confirmLabel="Cerrar sesión"
                    pendingLabel="Cerrando sesión..."
                    pending={false}
                    error=""
                    onConfirm={handleConfirmLogout}
                    onCancel={() => setShowConfirmation(false)}
                />
            )}
        </>
    )
}

