import React, { useState, useEffect } from 'react';
import SidebarInternacion from '../components/SidebarInternacion';
import styles from './InternacionDashboard.module.css';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const InternacionDashboard = () => {
    const [internaciones, setInternaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchInternaciones = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`${API}/internaciones?estado=Activa`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    throw new Error('Error al obtener las internaciones');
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
    
    const handleAdmitirPaciente = () => {
        navigate('/internacion/admitir');
    };

    return (
        <div className={styles.container}>
            <SidebarInternacion />
            <main className={styles.mainContent}>
                <div className={styles.header}>
                    <h1>Pacientes Internados Actualmente</h1>
                    <button onClick={handleAdmitirPaciente} className={styles.admitirBtn}>
                        Admitir Paciente
                    </button>
                </div>

                {loading && <p>Cargando internaciones...</p>}
                {error && <p className={styles.errorMsg}>Error: {error}</p>}
                
                {!loading && !error && (
                    <table className={styles.internacionesTable}>
                        <thead>
                            <tr>
                                <th>Paciente</th>
                                <th>DNI</th>
                                <th>Habitación</th>
                                <th>Cama</th>
                                <th>Fecha de Ingreso</th>
                                <th>Médico a Cargo</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {internaciones.length > 0 ? (
                                internaciones.map(int => (
                                    <tr key={int.id}>
                                        <td>{int.paciente_nombre}</td>
                                        <td>{int.paciente_dni}</td>
                                        <td>{int.habitacion || 'N/A'}</td>
                                        <td>{int.cama || 'N/A'}</td>
                                        <td>{new Date(int.fecha_ingreso).toLocaleDateString('es-AR')}</td>
                                        <td>{int.medico_nombre || 'N/A'}</td>
                                        <td>
                                            <button 
                                                onClick={() => handleViewDetails(int.id)}
                                                className={styles.detailsBtn}
                                            >
                                                Ver
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7">No hay pacientes internados actualmente.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </main>
        </div>
    );
};

export default InternacionDashboard; 
