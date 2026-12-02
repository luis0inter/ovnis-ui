import { Settings } from 'lucide-react'
import '../../styles/SettingsPage.css'
import AccountSettings from './AccountSettings.tsx'
import GlobeSettings from './GlobeSettings.tsx'
import SessionSettings from './SessionSettings.tsx'
import AboutSettings from './AboutSettings.tsx'

export default function SettingsPage() {
    return (
        <div className="settings-page">
            <header className="settings-header">
                <div>
                    <div className="settings-eyebrow">
                        <span className="settings-live-dot" aria-hidden="true" />
                        SYSTEM CONFIGURATION
                    </div>
                    <h1>Ajustes</h1>
                    <p>Personaliza tu experiencia dentro del archivo.</p>
                </div>
                <span className="settings-header-icon" aria-hidden="true">
                    <Settings size={28} />
                </span>
            </header>

            <div className="settings-grid">
                <AccountSettings />
                <GlobeSettings />
                <SessionSettings />
                <AboutSettings />
            </div>

            <footer className="settings-footer">
                OVNIS // GLOBAL OBSERVATION ARCHIVE
            </footer>
        </div>
    )
}

