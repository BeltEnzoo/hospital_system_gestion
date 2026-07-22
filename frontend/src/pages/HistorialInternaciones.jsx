import React, { useState, useEffect } from 'react';
import SidebarInternacion from '../components/SidebarInternacion';
import styles from './InternacionDashboard.module.css';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const HistorialInternaciones = () => {
    const [internaciones, setInternaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchInternaciones = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem('token');
                // Obtener todas las internaciones
                const response = await fetch(`${API}/internaciones`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    throw new Error('Error al obtener el historial de internaciones');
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
        navigate(`/internacion/detalle/${id}`);
    };

    return (
        <div className={styles.container}>
            <SidebarInternacion />
            <main className={styles.mainContent}>
                <div className={styles.header}>
                    <h1>Historial Completo de Internaciones</h1>
                </div>

                {loading && <p>Cargando historial...</p>}
                {error && <p style={{color: 'red'}}>{error}</p>}
                
                {!loading && !error && (
                    <div style={{background: 'white', borderRadius: '10px', padding: '20px', marginTop: '20px'}}>
                        {internaciones.length === 0 ? (
                            <p>No hay internaciones registradas.</p>
                        ) : (
                            <table style={{width: '100%', borderCollapse: 'collapse'}}>
                                <thead>
                                    <tr style={{background: '#f5f5f5'}}>
                                        <th style={{padding: '10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Paciente</th>
                                        <th style={{padding: '10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>DNI</th>
                                        <th style={{padding: '10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Fecha Ingreso</th>
                                        <th style={{padding: '10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Fecha Egreso</th>
                                        <th style={{padding: '10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Estado</th>
                                        <th style={{padding: '10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {internaciones.map(internacion => (
                                        <tr key={internacion.id} style={{borderBottom: '1px solid #eee'}}>
                                            <td style={{padding: '10px'}}>
                                                {internacion.paciente_nombre ||
                                                  internacion.paciente?.nombre_completo ||
                                                  'N/A'}
                                            </td>
                                            <td style={{padding: '10px'}}>{internacion.paciente_dni || 'N/A'}</td>
                                            <td style={{padding: '10px'}}>{new Date(internacion.fecha_ingreso).toLocaleDateString('es-AR')}</td>
                                            <td style={{padding: '10px'}}>{internacion.fecha_egreso ? new Date(internacion.fecha_egreso).toLocaleDateString('es-AR') : '-'}</td>
                                            <td style={{padding: '10px'}}>{internacion.estado || 'N/A'}</td>
                                            <td style={{padding: '10px'}}>
                                                <button 
                                                    onClick={() => handleViewDetails(internacion.id)}
                                                    style={{
                                                        background: '#3498db',
                                                        color: 'white',
                                                        border: 'none',
                                                        padding: '5px 15px',
                                                        borderRadius: '5px',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Ver Detalle
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default HistorialInternaciones;


