import type { AuthedFetch } from '../auth/AuthContext.tsx'
import type { ContentReport } from '../types.ts'

// SCRUM-109: Get pending content reports.
export async function getPendingReports(
    authFetch: AuthedFetch
): Promise<ContentReport[]> {
    return authFetch<ContentReport[]>('/api/admin/reports')
}


// SCRUM-109: Mark a report as reviewed.
export async function markReportReviewed(
    id: number,
    authFetch: AuthedFetch
): Promise<void> {
    return authFetch<void>(
        `/api/admin/reports/${id}/reviewed`,
        { method: 'PATCH' }
    )
}

// SCRUM-112: Change sighting visibility.
export async function setSightingVisibility(
    id: number,
    visible: boolean,
    authFetch: AuthedFetch
): Promise<void> {
    return authFetch<void>(
        `/api/admin/sightings/${id}/visibility`,
        {
            method: 'PATCH',
            body: { visible }
        }
    )
}

// SCRUM-115: Delete a sighting as administrator.
export async function deleteSightingAsAdmin(
    id: number,
    authFetch: AuthedFetch
): Promise<void> {
    return authFetch<void>(
        `/api/admin/sightings/${id}`,
        { method: 'DELETE' }
    )
}

// Delete a reported comment as administrator.
export async function deleteCommentAsAdmin(
    id: number,
    authFetch: AuthedFetch
): Promise<void> {
    return authFetch<void>(
        `/api/admin/comments/${id}`,
        { method: 'DELETE' }
    )
}