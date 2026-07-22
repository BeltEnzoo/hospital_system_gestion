import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SidebarInternacion from '../components/SidebarInternacion';
import SidebarMedico from '../components/SidebarMedico'; // 1. Importar el sidebar del médico
import Modal from '../components/Modal'; // Importar el modal
import styles from './InternacionDetalle.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const InternacionDetalle = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [internacion, setInternacion] = useState(null);
    const [evoluciones, setEvoluciones] = useState([]);
    const [nuevaEvolucion, setNuevaEvolucion] = useState('');
    const [isAltaModalOpen, setIsAltaModalOpen] = useState(false);
    const [isObitoModalOpen, setIsObitoModalOpen] = useState(false);
    const [diagnosticoEgreso, setDiagnosticoEgreso] = useState('');
    const [causaObito, setCausaObito] = useState('');
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [posting, setPosting] = useState(false);

    const userRol = (localStorage.getItem('rol') || '').toLowerCase(); // 2. Obtener el rol del usuario

    useEffect(() => {
        const fetchDatos = async () => {
            setLoading(true);
            setError('');
            try {
                const token = localStorage.getItem('token');
                
                // Fetch datos de la internación
                const resInternacion = await fetch(`${API}/internaciones/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!resInternacion.ok) throw new Error('Error al obtener los datos de la internación.');
                const dataInternacion = await resInternacion.json();
                setInternacion(dataInternacion);

                // Fetch evoluciones
                const resEvoluciones = await fetch(`${API}/internaciones/${id}/evoluciones`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!resEvoluciones.ok) throw new Error('Error al obtener las evoluciones.');
                const dataEvoluciones = await resEvoluciones.json();
                setEvoluciones(dataEvoluciones);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDatos();
    }, [id]);

    const handleAddEvolucion = async (e) => {
        e.preventDefault();
        if (!nuevaEvolucion.trim()) return;

        setPosting(true);
        setError('');
        
        try {
            const token = localStorage.getItem('token');
            const usuario_interno_id = localStorage.getItem('id');

            const response = await fetch(`${API}/internaciones/${id}/evoluciones`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    nota_evolucion: nuevaEvolucion,
                    usuario_interno_id: usuario_interno_id
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Error al agregar la evolución.');
            }

            const evolucionAgregada = await response.json();
            setEvoluciones([evolucionAgregada, ...evoluciones]);
            setNuevaEvolucion(''); // Limpiar el textarea

        } catch (err) {
            setError(err.message);
        } finally {
            setPosting(false);
        }
    };

    const handleDischarge = async (tipo, motivo) => {
        if (!motivo.trim()) {
            setError(`El campo es obligatorio para registrar ${tipo}.`);
            return;
        }
        setPosting(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const body = {
                estado: tipo === 'alta' ? 'Finalizada' : 'Obito',
                fecha_egreso: new Date().toISOString(),
                diagnostico_egreso: motivo,
            };

            const response = await fetch(`${API}/internaciones/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || `Error al registrar ${tipo}.`);
            }

            // Éxito
            setIsAltaModalOpen(false);
            setIsObitoModalOpen(false);
            navigate('/internacion/dashboard');

        } catch (err) {
            setError(err.message);
        } finally {
            setPosting(false);
        }
    };
    
    const renderSidebar = () => { // 3. Función para decidir qué sidebar mostrar
        const medicoRoles = ['medico', 'medico/a', 'médico', 'médico/a'];
        if (medicoRoles.includes(userRol)) {
            return <SidebarMedico />;
        }
        return <SidebarInternacion />;
    };

    if (loading) return <div>Cargando...</div>;
    if (error && !internacion) return <div>Error: {error}</div>;

    return (
        <div className={styles.container}>
            {renderSidebar()} {/* 4. Renderizar el sidebar correcto */}
            <main className={styles.mainContent}>
                <div className={styles.headerButtons}>
                    <button onClick={() => navigate(-1)} className={styles.backButton}>
                        &larr; Volver
                    </button>
                    {internacion && internacion.estado === 'Activa' && (
                        <div className={styles.actionButtons}>
                            <button onClick={() => setIsObitoModalOpen(true)} className={styles.obitoButton}>
                                Registrar Óbito
                            </button>
                            <button onClick={() => setIsAltaModalOpen(true)} className={styles.dischargeButton}>
                                Dar de Alta
                            </button>
                        </div>
                    )}
                </div>

                {internacion && (
                    <div className={styles.infoBox}>
                        <h2>Resumen de Internación</h2>
                        <div className={styles.infoGrid}>
                            <p><strong>Paciente:</strong> {internacion.paciente_nombre}</p>
                            <p><strong>DNI:</strong> {internacion.paciente_dni}</p>
                            <p><strong>Habitación:</strong> {internacion.habitacion || 'N/A'}</p>
                            <p><strong>Cama:</strong> {internacion.cama || 'N/A'}</p>
                            <p><strong>Fecha Ingreso:</strong> {new Date(internacion.fecha_ingreso).toLocaleString('es-AR')}</p>
                            <p><strong>Médico a Cargo:</strong> {internacion.medico_nombre || 'No asignado'}</p>
                            <p className={styles.fullWidth}><strong>Motivo de Ingreso:</strong> {internacion.motivo_ingreso}</p>
                            <p className={styles.fullWidth}><strong>Diagnóstico de Ingreso:</strong> {internacion.diagnostico_ingreso || 'N/A'}</p>
                        </div>
                    </div>
                )}

                <div className={styles.evolucionesSection}>
                    <h3>Evoluciones</h3>
                    
                    {internacion && internacion.estado === 'Activa' && (
                        <form onSubmit={handleAddEvolucion} className={styles.evolucionForm}>
                            <textarea
                                value={nuevaEvolucion}
                                onChange={(e) => setNuevaEvolucion(e.target.value)}
                                placeholder="Escribir nueva evolución..."
                                rows="4"
                                disabled={posting}
                            />
                            <button type="submit" disabled={posting}>
                                {posting ? 'Guardando...' : 'Agregar Evolución'}
                            </button>
                            {error && <p className={styles.errorMsg}>{error}</p>}
                        </form>
                    )}

                    <div className={styles.evolucionesList}>
                        {evoluciones.length > 0 ? (
                            evoluciones.map(evo => (
                                <div key={evo.id} className={styles.evolucionCard}>
                                    <div className={styles.evolucionHeader}>
                                        <strong>{evo.usuario_nombre}</strong>
                                        <span>{new Date(evo.fecha_evolucion).toLocaleString('es-AR')}</span>
                                    </div>
                                    <p>{evo.nota_evolucion}</p>
                                </div>
                            ))
                        ) : (
                            <p>No hay evoluciones para esta internación.</p>
                        )}
                    </div>
                </div>
            </main>

            {/* Modal para Alta */}
            <Modal isOpen={isAltaModalOpen} onClose={() => setIsAltaModalOpen(false)}>
                <div className={styles.modalContent}>
                    <h2>Confirmar Alta del Paciente</h2>
                    <p>Está a punto de dar de alta a <strong>{internacion?.paciente_nombre}</strong>. Por favor, complete la epicrisis o diagnóstico final.</p>
                    <textarea
                        rows="5"
                        placeholder="Epicrisis / Diagnóstico de egreso..."
                        value={diagnosticoEgreso}
                        onChange={(e) => setDiagnosticoEgreso(e.target.value)}
                        className={styles.modalTextarea}
                    />
                    {error && <p className={styles.errorMsgModal}>{error}</p>}
                    <div className={styles.modalActions}>
                        <button onClick={() => setIsAltaModalOpen(false)} className={styles.cancelBtn}>Cancelar</button>
                        <button onClick={() => handleDischarge('alta', diagnosticoEgreso)} disabled={posting} className={styles.confirmBtn}>
                            {posting ? 'Procesando...' : 'Confirmar Alta'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Modal para Óbito */}
            <Modal isOpen={isObitoModalOpen} onClose={() => setIsObitoModalOpen(false)}>
                <div className={styles.modalContent}>
                    <h2>Registrar Óbito</h2>
                    <p>Está a punto de registrar el fallecimiento de <strong>{internacion?.paciente_nombre}</strong>. Por favor, ingrese la causa.</p>
                    <textarea
                        rows="5"
                        placeholder="Causa de fallecimiento..."
                        value={causaObito}
                        onChange={(e) => setCausaObito(e.target.value)}
                        className={styles.modalTextarea}
                    />
                    {error && <p className={styles.errorMsgModal}>{error}</p>}
                    <div className={styles.modalActions}>
                        <button onClick={() => setIsObitoModalOpen(false)} className={styles.cancelBtn}>Cancelar</button>
                        <button onClick={() => handleDischarge('obito', causaObito)} disabled={posting} className={styles.confirmObitoBtn}>
                            {posting ? 'Registrando...' : 'Confirmar y Registrar'}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default InternacionDetalle; 
