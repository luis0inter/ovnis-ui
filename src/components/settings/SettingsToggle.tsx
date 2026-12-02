interface SettingsToggleProps {
    id: string
    label: string
    description: string
    checked: boolean
    onChange: (checked: boolean) => void
}

export default function SettingsToggle({
    id,
    label,
    description,
    checked,
    onChange,
}: SettingsToggleProps) {
    return (
        <div className="settings-toggle-row">
            <div className="settings-toggle-copy">
                <label htmlFor={id}>{label}</label>
                <p id={`${id}-description`}>{description}</p>
            </div>
            <label className="settings-switch" htmlFor={id}>
                <input
                    id={id}
                    type="checkbox"
                    role="switch"
                    aria-describedby={`${id}-description`}
                    checked={checked}
                    onChange={(event) => onChange(event.target.checked)}
                />
                <span className="settings-switch-track" aria-hidden="true">
                    <span className="settings-switch-thumb" />
                </span>
            </label>
        </div>
    )
}

