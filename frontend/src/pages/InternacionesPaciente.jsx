import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/pacienteClinicoTab.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const InternacionesPaciente = ({ pacienteId }) => {
    const [internaciones, setInternaciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        if (!pacienteId) return;

        const fetchInternaciones = async () => {
            setLoading(true);
            setError('');
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`${API}/internaciones?paciente_id=${pacienteId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    throw new Error('Error al obtener las internaciones del paciente');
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
    }, [pacienteId]);
    
    const handleViewDetails = (id) => {
        navigate(`/internacion/detalle/${id}`);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'No especificada';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-AR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return 'Fecha inválida';
        }
    };

    const formatTimeAgo = (dateString) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
            
            if (diffInDays === 0) return 'Hoy';
            if (diffInDays === 1) return 'Ayer';
            if (diffInDays < 7) return `Hace ${diffInDays} días`;
            if (diffInDays < 30) return `Hace ${Math.floor(diffInDays / 7)} semanas`;
            return `Hace ${Math.floor(diffInDays / 30)} meses`;
        } catch {
            return '';
        }
    };

    const getEstadoInfo = (estado) => {
        switch (estado?.toLowerCase()) {
            case 'obito':
                return { icon: '💔', label: 'Óbito', className: styles.estadoCancelada };
            case 'finalizada':
                return { icon: '✅', label: 'Finalizada', className: styles.estadoCompletada };
            case 'activa':
                return { icon: '🏥', label: 'Activa', className: styles.estadoActiva };
            default:
                return {
                    icon: '❓',
                    label: estado || 'No especificado',
                    className: styles.estadoDefault
                };
        }
    };

    const calculateDuration = (fechaIngreso, fechaEgreso) => {
        if (!fechaIngreso) return 'No especificada';
        
        const ingreso = new Date(fechaIngreso);
        const egreso = fechaEgreso ? new Date(fechaEgreso) : new Date();
        
        const diffTime = Math.abs(egreso - ingreso);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return '1 día';
        if (diffDays < 7) return `${diffDays} días`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} semanas`;
        return `${Math.floor(diffDays / 30)} meses`;
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingContainer}>
                    <div className={styles.loadingSpinner}></div>
                    <p>Cargando historial de internaciones...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.container}>
                <div className={styles.errorContainer}>
                    <span className={styles.errorIcon}>⚠️</span>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <h3 className={styles.title}>
                        <span className={styles.titleIcon}>🏥</span>
                        Historial de Internaciones
                    </h3>
                    <p className={styles.subtitle}>
                        Registro completo de internaciones del paciente
                    </p>
                </div>
                <div className={styles.stats}>
                    <div className={styles.statItem}>
                        <span className={styles.statNumber}>{internaciones.length}</span>
                        <span className={styles.statLabel}>Total</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statNumber}>
                            {internaciones.filter(i => i.estado?.toLowerCase() === 'activa').length}
                        </span>
                        <span className={styles.statLabel}>Activas</span>
                    </div>
                </div>
            </div>

            <div className={styles.internacionesSection}>
                {internaciones.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>🏥</div>
                        <h3>No hay internaciones registradas</h3>
                        <p>Este paciente no tiene historial de internaciones en el sistema</p>
                    </div>
                ) : (
                    <div className={styles.internacionesGrid}>
                        {internaciones.map(internacion => {
                            const estadoInfo = getEstadoInfo(internacion.estado);
                            const duracion = calculateDuration(internacion.fecha_ingreso, internacion.fecha_egreso);
                            
                            return (
                                <div key={internacion.id} className={styles.internacionCard}>
                                    <div className={styles.internacionHeader}>
                                        <div className={styles.internacionDate}>
                                            <span className={styles.dateIcon}>📅</span>
                                            <div>
                                                <span className={styles.dateValue}>
                                                    {formatDate(internacion.fecha_ingreso)}
                                                </span>
                                                <span className={styles.timeAgo}>
                                                    {formatTimeAgo(internacion.fecha_ingreso)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className={`${styles.estadoBadge} ${estadoInfo.className}`}>
                                            <span className={styles.estadoIcon}>{estadoInfo.icon}</span>
                                            <span className={styles.estadoLabel}>{estadoInfo.label}</span>
                                        </div>
                                    </div>
                                    
                                    <div className={styles.internacionContent}>
                                        <div className={styles.internacionSection}>
                                            <h5 className={styles.sectionTitle}>
                                                <span className={styles.sectionIcon}>🔍</span>
                                                Motivo de Ingreso
                                            </h5>
                                            <p className={styles.sectionContent}>
                                                {internacion.motivo_ingreso || 'No especificado'}
                                            </p>
                                        </div>
                                        
                                        {internacion.diagnostico_egreso && (
                                            <div className={styles.internacionSection}>
                                                <h5 className={styles.sectionTitle}>
                                                    <span className={styles.sectionIcon}>📋</span>
                                                    Diagnóstico de Egreso
                                                </h5>
                                                <p className={styles.sectionContent}>
                                                    {internacion.diagnostico_egreso}
                                                </p>
                                            </div>
                                        )}
                                        
                                        <div className={styles.internacionDetails}>
                                            <div className={styles.detailItem}>
                                                <span className={styles.detailLabel}>Duración:</span>
                                                <span className={styles.detailValue}>{duracion}</span>
                                            </div>
                                            
                                            {internacion.fecha_egreso && (
                                                <div className={styles.detailItem}>
                                                    <span className={styles.detailLabel}>Fecha de Egreso:</span>
                                                    <span className={styles.detailValue}>
                                                        {formatDate(internacion.fecha_egreso)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className={styles.internacionActions}>
                                        <button 
                                            onClick={() => handleViewDetails(internacion.id)}
                                            className={styles.detailsButton}
                                        >
                                            <span className={styles.buttonIcon}>👁️</span>
                                            Ver Detalles Completos
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default InternacionesPaciente; 
