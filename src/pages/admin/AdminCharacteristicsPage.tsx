import {useState, useEffect} from "react";
import { AlertCircle, CheckCircle2, Pencil, Plus } from "lucide-react";
import '../../styles/AdminCharacteristics.css';
import {useAuth} from "../../auth/AuthContext.tsx";
import type {Caracteristica} from "../../types.ts";
import {createCaracteristicas, getCaracteristicas} from "../../services/caracteristicas.ts";


export default function AdminCharacteristicsPage() {
    const [characteristics, setCharacteristics] = useState<Caracteristica[]>([]); //stores received characteristics
    const [loading, setLoading] = useState(true); //tells if we are waiting a response
    const {authFetch} = useAuth();
    const[error, setError] = useState(''); // stores a message in case of an error
    const [selectedCharacteristic, setSelectedCharacteristic] = useState<Caracteristica | null>(null); //this state can store an object type Caracteristica or a null
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newCharacteristicName, setNewCharacteristicName] = useState('');
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');
    const [editedName, setEditedName] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [success, setSuccess] = useState('');


    async function handleCreateCharacteristic(){
        //guard clause technique to stop a function from continuing under certain states
        if (creating || saving || loading) return;
        if (!newCharacteristicName.trim()) return;
        setCreating(true);
        setCreateError('');
        setSuccess('');
        try{
            const createdCaracteristic = await createCaracteristicas(
                {nombre: newCharacteristicName.trim()}, authFetch
            )
            setCharacteristics(prev => [...prev, createdCaracteristic]);
            setNewCharacteristicName('');
            setSuccess('Característica creada correctamente.');
            setShowCreateForm(false);
        }catch (error) {
            setCreateError(
                error instanceof Error
                    ? error.message
                    : "Ocurrió un error inesperado"
            );
        }finally{
            setCreating(false);
        }
    }
    async function loadCharacteristics(){

        setLoading(true);
        setError('');

        try{
            const characteristicsData =  await getCaracteristicas();

            setCharacteristics(characteristicsData);

        }catch(error){

            setError(
                error instanceof Error
                    ? error.message
                    : "Ocurrió un error inesperado"
            );

        }finally{
            setLoading(false);

        }
    }

    function handleEdit(characteristic: Caracteristica){
        if(saving || loading || creating){
            return;
        }
        handleCancelCreate();
        setSelectedCharacteristic(characteristic);
        setEditedName(characteristic.nombre);
        setSaveError('');
        setSuccess('');
    }

    function handleCancel(){
        setSelectedCharacteristic(null);
        setEditedName('');
    }

    useEffect(() =>{
        loadCharacteristics();
    },[])
function handleCancelCreate(){
    setShowCreateForm(false);
    setNewCharacteristicName('');
    setCreateError('');

}

function handleOpenCreate(){
        if(saving || loading || creating){
            return;
        }
        handleCancel();
        setNewCharacteristicName('');
        setCreateError('');
        setSuccess('');
        setShowCreateForm(true);
}
    async function handleSave(){

        if(selectedCharacteristic === null || saving){
            return;
        }
        if(editedName === ''){
            return;
        }
        setSaving(true);
        setSaveError('');
        setSuccess('');
        try{
            const updatedCharacteristic = await authFetch<Caracteristica>(
                `/api/admin/caracteristicas/${selectedCharacteristic.id}`,
                {
                    method: 'PUT',
                    body: {
                        nombre: editedName.trim()
                    }
                }
            );

            // Update the table with the characteristic returned by the server.
            setCharacteristics(previousCharacteristics =>
                previousCharacteristics.map(characteristic =>
                    characteristic.id === updatedCharacteristic.id
                        ? updatedCharacteristic
                        : characteristic
                )
            );

            setSelectedCharacteristic(null);
            setEditedName('');
            setSuccess('Característica actualizada correctamente.');
        }catch (error) {
            setSaveError(
                error instanceof Error
                ? error.message
                    : 'Ocurrió un error inesperado'
            );
        }finally{
            setSaving(false);

        }
    }

    async function handleDelete(){

    }

    void handleDelete;

    return (
        <div className="admin-characteristics">
            <div className="characteristics-table-header">
                <div className="characteristics-page-heading">
                    <h1>Características</h1>
                    <p>Gestiona el catálogo de clasificación de avistamientos.</p>
                </div>
                <button type="button" onClick={handleOpenCreate}
                        className="characteristic-button characteristic-button--primary create-char-button">
                    <Plus size={18} aria-hidden="true" />
                    Nueva característica
                </button>
            </div>

            {loading && <p className="characteristic-loading">Cargando características...</p>}

            {error && (
                <p className="characteristic-error" role="alert">
                    <AlertCircle size={18} aria-hidden="true" />
                    {error}
                </p>
            )}

            {success && (
                <p className="characteristic-success" role="status">
                    <CheckCircle2 size={18} aria-hidden="true" />
                    {success}
                </p>
            )}

            {!loading && !error && (
                <section className="characteristics-table-card" aria-labelledby="characteristics-catalog-title">
                    <div className="characteristics-table-card-header">
                        <h2 id="characteristics-catalog-title">Catálogo de características</h2>
                        <span className="characteristics-count">
                            {characteristics.length} {characteristics.length === 1 ? 'característica' : 'características'}
                        </span>
                    </div>

                    <div className="characteristics-table-scroll">
                        <table>
                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Acciones</th>
                            </tr>
                            </thead>
                            <tbody>
                            {characteristics.map(characteristic => (
                                <tr key={characteristic.id}>
                                    <td>{characteristic.id}</td>
                                    <td>{characteristic.nombre}</td>
                                    <td className="characteristic-actions-cell">
                                        <button
                                            type="button"
                                            className="characteristic-button characteristic-button--secondary characteristic-edit-button"
                                            onClick={() => handleEdit(characteristic)}
                                        >
                                            <Pencil size={15} aria-hidden="true" />
                                            Editar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>

                    {characteristics.length === 0 && (
                        <p className="characteristics-empty">No hay características disponibles.</p>
                    )}
                </section>
            )}

            {showCreateForm && (
                <div className="characteristic-form">
                    <h2>Añadir característica</h2>
                    <label htmlFor="characteristic-new-name">Nombre</label>
                    <input
                        id="characteristic-new-name"
                        type="text"
                        value={newCharacteristicName}
                        onChange={(event) => setNewCharacteristicName(event.target.value)}
                    />

                    {createError && (
                        <p className="characteristic-error" role="alert">
                            <AlertCircle size={18} aria-hidden="true" />
                            {createError}
                        </p>
                    )}

                    <div className="characteristic-form-actions">
                        <button type="button" className="characteristic-button characteristic-button--secondary"
                                onClick={handleCancelCreate}>
                            Cancelar
                        </button>
                        <button type="button" className="characteristic-button characteristic-button--primary"
                                onClick={handleCreateCharacteristic} disabled={creating || !newCharacteristicName.trim()}>
                            {creating ? 'Añadiendo...' : 'Añadir característica'}
                        </button>
                    </div>
                </div>
            )}

            {selectedCharacteristic !== null && (
                <div className="characteristic-form">
                    <h2>Editar característica</h2>
                    <p className="characteristic-id">ID: {selectedCharacteristic.id}</p>
                    <label htmlFor="characteristic-name">Nombre</label>
                    <input
                        id="characteristic-name"
                        type="text"
                        value={editedName}
                        onChange={(event) => setEditedName(event.target.value)}
                    />

                    {saveError && (
                        <p className="characteristic-error" role="alert">
                            <AlertCircle size={18} aria-hidden="true" />
                            {saveError}
                        </p>
                    )}

                    <div className="characteristic-form-actions">
                        <button type="button" className="characteristic-button characteristic-button--secondary"
                                onClick={handleCancel}>
                            Cancelar
                        </button>
                        <button type="button" className="characteristic-button characteristic-button--primary"
                                onClick={handleSave} disabled={saving || !editedName.trim()}>
                            {saving ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}