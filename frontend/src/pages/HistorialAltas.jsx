import React, { useState, useEffect } from 'react';
import SidebarInternacion from '../components/SidebarInternacion';
import styles from './InternacionDashboard.module.css'; // Reutilizamos estilos del dashboard
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const HistorialAltas = () => {
    const [internaciones, setInternaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchInternaciones = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem('token');
                // Buscamos las internaciones con estado "Finalizada" y "Obito"
                const response = await fetch(`${API}/internaciones?estado=Finalizada,Obito`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    throw new Error('Error al obtener el historial de altas');
                }
                const data = await response.json();
                setInternaciones(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchInternaciones();
    }, []);
    
    const handleViewDetails = (id) => {
        // Navegamos a la misma vista de detalle
        navigate(`/internacion/detalle/${id}`);
    };

    return (
        <div className={styles.container}>
            <SidebarInternacion />
            <main className={styles.mainContent}>
                <div className={styles.header}>
                    <h1>Historial de Altas</h1>
                </div>

                {loading && <p>Cargando historial...</p>}
                {error && <p className={styles.errorMsg}>Error: {error}</p>}
                
                {!loading && !error && (
                    <table className={styles.internacionesTable}>
                        <thead>
                            <tr>
                                <th>Paciente</th>
                                <th>DNI</th>
                                <th>Fecha de Ingreso</th>
                                <th>Fecha de Egreso</th>
                                <th>Médico a Cargo</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {internaciones.length > 0 ? (
                                internaciones.map(int => (
                                    <tr key={int.id}>
                                        <td>{int.paciente_nombre}</td>
                                        <td>{int.paciente_dni}</td>
                                        <td>{new Date(int.fecha_ingreso).toLocaleDateString('es-AR')}</td>
                                        <td>{int.fecha_egreso ? new Date(int.fecha_egreso).toLocaleDateString('es-AR') : 'N/A'}</td>
                                        <td>{int.medico_nombre || 'N/A'}</td>
                                        <td className={int.estado === 'Obito' ? styles.estadoObito : ''}>{int.estado}</td>
                                        <td>
                                            <button 
                                                onClick={() => handleViewDetails(int.id)}
                                                className={styles.detailsBtn}
                                            >
                                                Ver Detalles
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7">No hay altas ni óbitos registrados en el historial.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </main>
        </div>
    );
};

export default HistorialAltas; 
