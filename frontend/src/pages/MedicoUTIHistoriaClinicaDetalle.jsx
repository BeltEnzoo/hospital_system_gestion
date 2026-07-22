import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import SidebarMedicoUTI from '../components/SidebarMedicoUTI';
import styles from './MedicoHistoriaClinica.module.css';
import ConsultasMedicasPacienteUTI from './ConsultasMedicasPacienteUTI';
import AlergiasPaciente from './AlergiasPaciente';
import IngresosGuardiaPaciente from './IngresosGuardiaPaciente';
import ResumenPaciente from './ResumenPaciente';
import ECGPaciente from './ECGPaciente';
import InternacionesPaciente from './InternacionesPaciente';
import CirugiasPaciente from './CirugiasPaciente';
import LaboratoriosPaciente from './LaboratoriosPaciente';
import ImagenesPaciente from './ImagenesPaciente';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const TABS = [
  { key: 'resumen', label: 'Resumen' },
  { key: 'consultas', label: 'Consultas' },
  { key: 'internaciones', label: 'Internaciones' },
  { key: 'ecg', label: 'ECG' },
  { key: 'imagenes', label: 'Imágenes médicas' },
  { key: 'alergias', label: 'Alergias' },
  { key: 'laboratorios', label: 'Laboratorios' },
  { key: 'ingresoguardia', label: 'IG' },
  { key: 'cirugias', label: 'Cirugías' },
];

const MedicoUTIHistoriaClinicaDetalle = () => {
  const { pacienteId } = useParams();
  const location = useLocation();
  const [tab, setTab] = useState('resumen');
  const [paciente, setPaciente] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPaciente = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/usuarios/${pacienteId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        
        if (res.ok) {
          setPaciente(data);
        } else {
          setError(data.error || 'Error al cargar paciente');
        }
      } catch (err) {
        setError('Error de conexión');
      } finally {
        setLoading(false);
      }
    };

    if (pacienteId) {
      fetchPaciente();
    }
  }, [pacienteId]);

  const renderTabContent = () => {
    if (!paciente) return null;

    switch (tab) {
      case 'resumen':
        return <ResumenPaciente pacienteId={pacienteId} />;
      case 'consultas':
        return <ConsultasMedicasPacienteUTI pacienteId={pacienteId} />;
      case 'internaciones':
        return <InternacionesPaciente pacienteId={pacienteId} />;
      case 'ecg':
        return <ECGPaciente pacienteId={pacienteId} />;
      case 'imagenes':
        return <ImagenesPaciente pacienteId={pacienteId} />;
      case 'alergias':
        return <AlergiasPaciente pacienteId={pacienteId} />;
      case 'laboratorios':
        return <LaboratoriosPaciente pacienteId={pacienteId} />;
      case 'ingresoguardia':
        return <IngresosGuardiaPaciente pacienteId={pacienteId} />;
      case 'cirugias':
        return <CirugiasPaciente pacienteId={pacienteId} />;
      default:
        return <ResumenPaciente pacienteId={pacienteId} />;
    }
  };

  if (loading) {
    return (
      <div className={styles.pageContainer}>
        <SidebarMedicoUTI />
        <div className={styles.mainContent}>
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinner}></div>
            <p>Cargando historial clínico...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.pageContainer}>
        <SidebarMedicoUTI />
        <div className={styles.mainContent}>
          <div className={styles.errorContainer}>
            <h2>❌ Error</h2>
            <p>{error}</p>
            <button onClick={() => window.history.back()} className={styles.backButton}>
              ← Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!paciente) {
    return (
      <div className={styles.pageContainer}>
        <SidebarMedicoUTI />
        <div className={styles.mainContent}>
          <div className={styles.errorContainer}>
            <h2>👤 Paciente no encontrado</h2>
            <p>No se pudo cargar la información del paciente</p>
            <button onClick={() => window.history.back()} className={styles.backButton}>
              ← Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <SidebarMedicoUTI />
      <div className={styles.mainContent}>
        <div className={styles.container}>
          {/* Header del paciente */}
          <div className={styles.patientHeader}>
            <div className={styles.patientInfo}>
              <h1>{paciente.nombre_completo}</h1>
              <div className={styles.patientDetails}>
                <span>DNI: {paciente.dni}</span>
                <span>Nacimiento: {paciente.fecha_nacimiento ? new Date(paciente.fecha_nacimiento).toLocaleDateString('es-AR') : 'No registrada'}</span>
                <span>Obra social: {paciente.obra_social || 'No registrada'}</span>
              </div>
            </div>
          </div>

          {/* Tabs de navegación */}
          <div className={styles.tabsContainer}>
            <div className={styles.tabs}>
              {TABS.map((tabItem) => (
                <button
                  key={tabItem.key}
                  className={`${styles.tab} ${tab === tabItem.key ? styles.activeTab : ''}`}
                  onClick={() => setTab(tabItem.key)}
                >
                  {tabItem.label}
                </button>
              ))}
            </div>
          </div>

          {/* Contenido de la pestaña activa */}
          <div className={styles.tabContent}>
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicoUTIHistoriaClinicaDetalle;

