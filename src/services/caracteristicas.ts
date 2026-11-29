import { api } from '../api.ts'
import type {Caracteristica, CaracteristicaInput} from '../types'
import type {AuthedFetch} from "../auth/AuthContext.tsx";

// Public endpoint (SCRUM-34). The backend only returns characteristics the admin
// keeps active, so this list is already the correct catalog for HU-032's criterios 1 y 2.
export async function getCaracteristicas(): Promise<Caracteristica[]> {
    return api<Caracteristica[]>('/api/caracteristicas')
}



export async function createCaracteristicas(payload:CaracteristicaInput, authFetch: AuthedFetch): Promise<Caracteristica>{
    return authFetch<Caracteristica>('/api/admin/caracteristicas', {method: 'POST', body: payload})
}

export async function deleteCaracteristica(id: number, authFetch: AuthedFetch): Promise<void> {
    await authFetch<void>(`/api/admin/caracteristicas/${id}`, {method: 'DELETE'})
}


