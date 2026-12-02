export interface GlobePreferences {
    autoRotate: boolean
    showInstructions: boolean
}

export const GLOBE_PREFERENCES_KEY = 'ovnis.globe.preferences'

export const DEFAULT_GLOBE_PREFERENCES: GlobePreferences = {
    autoRotate: false,
    showInstructions: true,
}

export function getDefaultGlobePreferences(): GlobePreferences {
    return { ...DEFAULT_GLOBE_PREFERENCES }
}

function isGlobePreferences(value: unknown): value is GlobePreferences {
    if (!value || typeof value !== 'object') return false

    const candidate = value as Record<string, unknown>
    return typeof candidate.autoRotate === 'boolean'
        && typeof candidate.showInstructions === 'boolean'
}

export function readGlobePreferences(): GlobePreferences {
    try {
        const stored = window.localStorage.getItem(GLOBE_PREFERENCES_KEY)
        if (!stored) return getDefaultGlobePreferences()

        const parsed: unknown = JSON.parse(stored)
        return isGlobePreferences(parsed)
            ? {
                autoRotate: parsed.autoRotate,
                showInstructions: parsed.showInstructions,
            }
            : getDefaultGlobePreferences()
    } catch {
        return getDefaultGlobePreferences()
    }
}

export function saveGlobePreferences(preferences: GlobePreferences): void {
    if (!isGlobePreferences(preferences)) {
        throw new Error('Las preferencias orbitales no son válidas.')
    }

    try {
        window.localStorage.setItem(
            GLOBE_PREFERENCES_KEY,
            JSON.stringify(preferences)
        )
    } catch {
        throw new Error('No fue posible guardar las preferencias en este navegador.')
    }
}

