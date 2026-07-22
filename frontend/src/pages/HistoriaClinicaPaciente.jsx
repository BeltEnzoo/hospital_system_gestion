import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import SidebarMedico from '../components/SidebarMedico';
import SidebarMedicoGuardia from '../components/SidebarMedicoGuardia';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, LoadingSpinner } from '../components/ui';
import mStyles from '../styles/medicoPages.module.css';
import ConsultasMedicasPaciente from './ConsultasMedicasPaciente';
import AlergiasPaciente from './AlergiasPaciente';
import IngresosGuardiaPaciente from './IngresosGuardiaPaciente';
import ResumenPaciente from './ResumenPaciente';
import ECGPaciente from './ECGPaciente';
import InternacionesPaciente from './InternacionesPaciente';
import CirugiasPaciente from './CirugiasPaciente';
import LaboratoriosPaciente from './LaboratoriosPaciente';
import ImagenesPaciente from './ImagenesPaciente';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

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

const HistoriaClinicaPaciente = () => {
  const { pacienteId } = useParams();
  const location = useLocation();
  const [tab, setTab] = useState('resumen');
  const [paciente, setPaciente] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isMedicoGuardia = location.pathname.includes('/medico-guardia/');
  const sidebar = isMedicoGuardia ? <SidebarMedicoGuardia /> : <SidebarMedico />;

  useEffect(() => {
    const fetchPaciente = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/usuarios/${pacienteId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setPaciente(data);
        else setError(data.message || 'No se encontró el paciente');
      } catch {
        setError('Error de conexión');
      } finally {
        setLoading(false);
      }
    };
    fetchPaciente();
  }, [pacienteId]);

  return (
    <AppShell sidebar={sidebar}>
      <div className={layout.container}>
        {loading ? (
          <LoadingSpinner message="Cargando paciente..." />
        ) : error ? (
          <p className={mStyles.errorMessage}>{error}</p>
        ) : paciente ? (
          <>
            <PageHeader
              title="Historia clínica"
              subtitle={paciente.nombre_completo}
            />

            <div className={mStyles.patientBanner}>
              <p className={mStyles.patientName}>{paciente.nombre_completo}</p>
              <p className={mStyles.patientMeta}>
                DNI: {paciente.dni}
                {' · '}
                Nacimiento:{' '}
                {paciente.fecha_nacimiento
                  ? new Date(paciente.fecha_nacimiento).toLocaleDateString('es-AR')
                  : '—'}
                {' · '}
                Obra social: {paciente.obra_social || '—'}
              </p>
            </div>

            <Card>
              <div className={mStyles.tabs}>
                {TABS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={
                      tab === t.key
                        ? `${mStyles.tabButton} ${mStyles.tabButtonActive}`
                        : mStyles.tabButton
                    }
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className={mStyles.tabContent}>
                {tab === 'resumen' && <ResumenPaciente pacienteId={pacienteId} />}
                {tab === 'consultas' && <ConsultasMedicasPaciente pacienteId={pacienteId} />}
                {tab === 'internaciones' && <InternacionesPaciente pacienteId={pacienteId} />}
                {tab === 'ecg' && <ECGPaciente pacienteId={pacienteId} />}
                {tab === 'imagenes' && <ImagenesPaciente pacienteId={pacienteId} />}
                {tab === 'alergias' && <AlergiasPaciente pacienteId={pacienteId} />}
                {tab === 'laboratorios' && <LaboratoriosPaciente pacienteId={pacienteId} />}
                {tab === 'ingresoguardia' && <IngresosGuardiaPaciente pacienteId={pacienteId} />}
                {tab === 'cirugias' && <CirugiasPaciente pacienteId={pacienteId} />}
              </div>
            </Card>
          </>
        ) : null}
      </div>
    </AppShell>
  );
};

export default HistoriaClinicaPaciente;
