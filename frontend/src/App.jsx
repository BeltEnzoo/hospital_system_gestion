import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Dashboard from './pages/Dashboard';
import SolicitarTurno from './pages/SolicitarTurno';
import LoginInterno from './pages/LoginInterno';
import AdminDashboard from './pages/AdminDashboard';
import AprobarUsuarios from './pages/AprobarUsuarios';
import GestionTurnos from './pages/GestionTurnos';
import CargarTurnoPaciente from './pages/CargarTurnoPaciente';
import GestionPacientes from './pages/GestionPacientes';
import SistemasDashboard from './pages/SistemasDashboard';
import GestionProfesionales from './pages/GestionProfesionales';
import GestionEspecialidades from './pages/GestionEspecialidades';
import GestionHorarios from './pages/GestionHorarios';
import GestionarHorariosCupos from './pages/GestionarHorariosCupos';
import GestionPersonal from './pages/GestionPersonal';
import DashboardGuardia from './pages/DashboardGuardia';
import HistorialGuardia from './pages/HistorialGuardia';
import GestionCamasObservacion from './pages/GestionCamasObservacion';
import MedicosGuardia from './pages/MedicosGuardia';
import MedicosUti from './pages/MedicosUti';
import DashboardTerapiaIntensiva from './pages/DashboardTerapiaIntensiva';
import PacientesUTI from './pages/PacientesUTI';
import GestionCamasUTI from './pages/GestionCamasUTI';
import IndicacionesMedicasUTI from './pages/IndicacionesMedicasUTI';
import HistorialUTI from './pages/HistorialUTI';
import FormularioIngresoUTI from './pages/FormularioIngresoUTI';
import MedicoDashboard from './pages/MedicoDashboard';
import MedicoHistoriaClinica from './pages/MedicoHistoriaClinica';
import HistoriaClinicaPaciente from './pages/HistoriaClinicaPaciente';
import MedicoUTIHistoriaClinica from './pages/MedicoUTIHistoriaClinica';
import MedicoUTIHistoriaClinicaDetalle from './pages/MedicoUTIHistoriaClinicaDetalle';
import InternacionDashboard from './pages/InternacionDashboard';
import AdmitirPaciente from './pages/AdmitirPaciente';
import InternacionDetalle from './pages/InternacionDetalle';
import HistorialAltas from './pages/HistorialAltas';
import HistorialInternaciones from './pages/HistorialInternaciones';
import SidebarQuirofano from './components/SidebarQuirofano';
import DashboardQuirofano from './pages/DashboardQuirofano';
import HistorialCirugias from './pages/HistorialCirugias';
import HemoterapiaDashboard from './pages/HemoterapiaDashboard';
import DonantesHemoterapia from './pages/DonantesHemoterapia';
import HistorialDonantes from './pages/HistorialDonantes';
import LaboratorioDashboard from './pages/LaboratorioDashboard';
import GestionTurnosLaboratorio from './pages/GestionTurnosLaboratorio';
import GestionOrdenesLaboratorio from './pages/GestionOrdenesLaboratorio';
import ImagenesDashboard from './pages/ImagenesDashboard';
import GestionTurnosImagenes from './pages/GestionTurnosImagenes';
import RegistroAgendaImagenes from './pages/RegistroAgendaImagenes';
import GestionOrdenesImagenes from './pages/GestionOrdenesImagenes';
import ListadoEstudioImagen from './pages/ListadoEstudioImagen';
import SolicitarEstudioImagen from './pages/SolicitarEstudioImagen';
import DashboardEnfermeriaGuardia from './pages/DashboardEnfermeriaGuardia';
import GestionSignosVitales from './pages/GestionSignosVitales';
import InyectablesPendientes from './pages/InyectablesPendientes';
import HistorialInyectables from './pages/HistorialInyectables';
import DashboardMedicoGuardia from './pages/DashboardMedicoGuardia';
import IndicacionesMedicoGuardia from './pages/IndicacionesMedicoGuardia';
import MedicoGuardiaHistoriaClinica from './pages/MedicoGuardiaHistoriaClinica';
import VacunacionDashboard from './pages/VacunacionDashboard';
import BuscarPacienteVacunacion from './pages/BuscarPacienteVacunacion';
import AplicarVacuna from './pages/AplicarVacuna';
import RecordatoriosVacunacion from './pages/RecordatoriosVacunacion';
import ControlStockVacunacion from './pages/ControlStockVacunacion';
import DashboardCaps from './pages/DashboardCaps';
import ListaCaps from './pages/ListaCaps';
import FormularioCaps from './pages/FormularioCaps';
import SeleccionModo from './pages/SeleccionModo';
import GestionModosProfesionales from './pages/GestionModosProfesionales';
import GestionModosProfesionalesSimple from './pages/GestionModosProfesionalesSimple';
import FarmaciaDashboard from './pages/FarmaciaDashboard';
import GestionMedicamentos from './pages/GestionMedicamentos';
import ControlStockFarmacia from './pages/ControlStockFarmacia';
import MovimientosFarmacia from './pages/MovimientosFarmacia';
import RecetasMedicas from './pages/RecetasMedicas';
import GenerarReceta from './pages/GenerarReceta';
import MisRecetas from './pages/MisRecetas';
import DashboardEnfermeriaUTI from './pages/DashboardEnfermeriaUTI';
import PacientesEnfermeriaUTI from './pages/PacientesEnfermeriaUTI';
import IndicacionesEnfermeriaUTI from './pages/IndicacionesEnfermeriaUTI';
import DashboardMaternidad from './pages/DashboardMaternidad';
import RegistrarParto from './pages/RegistrarParto';
import PartosActivos from './pages/PartosActivos';
import RecienNacidos from './pages/RecienNacidos';
import DarAlta from './pages/DarAlta';
import HistorialPartos from './pages/HistorialPartos';
import CrearRecienNacido from './pages/CrearRecienNacido';
import DashboardInternacionesPediatricas from './pages/DashboardInternacionesPediatricas';
import RegistrarInternacionPediatrica from './pages/RegistrarInternacionPediatrica';
import InternacionesActivas from './pages/InternacionesActivas';
import HistorialInternacionesPediatricas from './pages/HistorialInternacionesPediatricas';
import DetalleInternacionPediatrica from './pages/DetalleInternacionPediatrica';
import DarAltaPediatrica from './pages/DarAltaPediatrica';
import DashboardEstadistica from './pages/DashboardEstadistica';
import EstadisticasMaternidad from './pages/EstadisticasMaternidad';
import EstadisticasInternacion from './pages/EstadisticasInternacion';
import EstadisticasUTI from './pages/EstadisticasUTI';
import EstadisticasGuardia from './pages/EstadisticasGuardia';
import EstadisticasVacunacion from './pages/EstadisticasVacunacion';
import EstadisticasConsultorios from './pages/EstadisticasConsultorios';
import EstadisticasCaps from './pages/EstadisticasCaps';
import EstadisticasCirugia from './pages/EstadisticasCirugia';
import EstadisticasLaboratorio from './pages/EstadisticasLaboratorio';
import EstadisticasHemoterapia from './pages/EstadisticasHemoterapia';
import EstadisticasObitos from './pages/EstadisticasObitos';
import './App.css';

// Componente para proteger rutas
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

// Componente para proteger rutas de admin
const ProtectedAdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'administrativo') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de guardia
const ProtectedGuardiaRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'admguardia') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de médico
const ProtectedMedicoRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = (localStorage.getItem('rol') || '').toLowerCase();
  if (!token || !['medico', 'medico/a', 'médico', 'médico/a'].includes(rol)) {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de Internación
const ProtectedInternacionRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = (localStorage.getItem('rol') || '').toLowerCase();
  // Ajusta los roles que pueden acceder si es necesario
  if (!token || !['internacion', 'sistemas', 'medico', 'medico/a', 'médico', 'médico/a'].includes(rol)) {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de quirófano
const ProtectedQuirofanoRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = (localStorage.getItem('rol') || '').toLowerCase();
  if (!token || rol !== 'quirofano') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de hemoterapia
const ProtectedHemoterapiaRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = (localStorage.getItem('rol') || '').toLowerCase();
  if (!token || rol !== 'hemoterapia') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de laboratorio
const ProtectedLaboratorioRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'laboratorio') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de enfermería de guardia
const ProtectedEnfermeriaGuardiaRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'enfermeria_guardia') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de médico de guardia
const ProtectedMedicoGuardiaRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'medico_guardia') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de médico de terapia intensiva
const ProtectedMedicoTerapiaRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'medico_terapia') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de imágenes
const ProtectedImagenesRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'imagenes') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de vacunación
const ProtectedVacunacionRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'vacunacion') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de farmacia
const ProtectedFarmaciaRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'farmacia') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

const ProtectedEstadisticaRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'estadistica') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de enfermería UTI
const ProtectedEnfermeriaUTIRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'enfermeria_uti') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de sistemas
const ProtectedSistemasRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  if (!token || rol !== 'sistemas') {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

// Componente para proteger rutas de maternidad
const ProtectedMaternidadRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const rol = (localStorage.getItem('rol') || '').toLowerCase();
  const rolesAutorizados = [
    'maternidad',
    'sistemas',
    'medico',
    'medico/a',
    'médico',
    'médico/a',
    'medico_guardia',
    'enfermeria',
    'enfermeria_guardia',
    'internacion'
  ];
  if (!token || !rolesAutorizados.includes(rol)) {
    return <Navigate to="/portalinterno/login" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registrar" element={<Registro />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/solicitar-turno" 
          element={
            <ProtectedRoute>
              <SolicitarTurno />
            </ProtectedRoute>
          } 
        />
        <Route path="/portalinterno/login" element={<LoginInterno />} />
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          } 
        />
        <Route 
          path="/admin/aprobar-usuarios" 
          element={
            <ProtectedAdminRoute>
              <AprobarUsuarios />
            </ProtectedAdminRoute>
          } 
        />
        <Route 
          path="/admin/gestion-turnos" 
          element={
            <ProtectedAdminRoute>
              <GestionTurnos />
            </ProtectedAdminRoute>
          } 
        />
        <Route 
          path="/admin/cargar-turno" 
          element={
            <ProtectedAdminRoute>
              <CargarTurnoPaciente />
            </ProtectedAdminRoute>
          } 
        />
        <Route 
          path="/admin/gestion-pacientes" 
          element={
            <ProtectedAdminRoute>
              <GestionPacientes />
            </ProtectedAdminRoute>
          } 
        />
        <Route 
          path="/sistemas/dashboard" 
          element={
            <ProtectedSistemasRoute>
              <SistemasDashboard />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/gestionar-profesionales" 
          element={
            <ProtectedSistemasRoute>
              <GestionProfesionales />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/gestionar-especialidades" 
          element={
            <ProtectedSistemasRoute>
              <GestionEspecialidades />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/gestionar-horarios-cupos/:profesionalId" 
          element={
            <ProtectedSistemasRoute>
              <GestionarHorariosCupos />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/gestionar-horarios" 
          element={
            <ProtectedSistemasRoute>
              <GestionHorarios />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/gestion-personal" 
          element={
            <ProtectedSistemasRoute>
              <GestionPersonal />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/guardia/dashboard" 
          element={
            <ProtectedGuardiaRoute>
              <DashboardGuardia />
            </ProtectedGuardiaRoute>
          } 
        />
        <Route 
          path="/guardia/historial" 
          element={
            <ProtectedGuardiaRoute>
              <HistorialGuardia />
            </ProtectedGuardiaRoute>
          } 
        />
        <Route 
          path="/guardia/camas-observacion" 
          element={
            <ProtectedGuardiaRoute>
              <GestionCamasObservacion />
            </ProtectedGuardiaRoute>
          } 
        />
        <Route 
          path="/sistemas/medicos-guardia" 
          element={
            <ProtectedSistemasRoute>
              <MedicosGuardia />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/medicos-uti" 
          element={
            <ProtectedSistemasRoute>
              <MedicosUti />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/caps" 
          element={
            <ProtectedSistemasRoute>
              <DashboardCaps />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/caps/lista" 
          element={
            <ProtectedSistemasRoute>
              <ListaCaps />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/caps/nuevo" 
          element={
            <ProtectedSistemasRoute>
              <FormularioCaps />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/sistemas/caps/:id/editar" 
          element={
            <ProtectedSistemasRoute>
              <FormularioCaps />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/seleccion-modo" 
          element={<SeleccionModo />} 
        />
        <Route 
          path="/sistemas/modos-profesionales" 
          element={
            <ProtectedSistemasRoute>
              {console.log('🔍 RUTA CARGADA - sistemas/modos-profesionales')}
              <GestionModosProfesionales />
            </ProtectedSistemasRoute>
          } 
        />
        <Route 
          path="/medico/dashboard" 
          element={
            <ProtectedMedicoRoute>
              <MedicoDashboard />
            </ProtectedMedicoRoute>
          } 
        />
        <Route 
          path="/medico/historia-clinica" 
          element={
            <ProtectedMedicoRoute>
              <MedicoHistoriaClinica />
            </ProtectedMedicoRoute>
          } 
        />
        <Route 
          path="/medico/historia-clinica/:pacienteId" 
          element={
            <ProtectedMedicoRoute>
              <HistoriaClinicaPaciente />
            </ProtectedMedicoRoute>
          } 
        />
        <Route
          path="/internacion/dashboard"
          element={
            <ProtectedInternacionRoute>
              <InternacionDashboard />
            </ProtectedInternacionRoute>
          }
        />
        <Route
          path="/internacion/admitir"
          element={
            <ProtectedInternacionRoute>
              <AdmitirPaciente />
            </ProtectedInternacionRoute>
          }
        />
        <Route
          path="/internacion/detalle/:id"
          element={
            <ProtectedInternacionRoute>
              <InternacionDetalle />
            </ProtectedInternacionRoute>
          }
        />
        <Route
          path="/internacion/historial"
          element={
            <ProtectedInternacionRoute>
              <HistorialAltas />
            </ProtectedInternacionRoute>
          }
        />
        <Route
          path="/internacion/historial-completo"
          element={
            <ProtectedInternacionRoute>
              <HistorialInternaciones />
            </ProtectedInternacionRoute>
          }
        />
        <Route
          path="/quirofano/dashboard"
          element={
            <ProtectedQuirofanoRoute>
              <DashboardQuirofano />
            </ProtectedQuirofanoRoute>
          }
        />
        <Route
          path="/quirofano/historial"
          element={
            <ProtectedQuirofanoRoute>
              <HistorialCirugias />
            </ProtectedQuirofanoRoute>
          }
        />
        <Route
          path="/hemoterapia/dashboard"
          element={
            <ProtectedHemoterapiaRoute>
              <HemoterapiaDashboard />
            </ProtectedHemoterapiaRoute>
          }
        />
        <Route
          path="/hemoterapia/donantes"
          element={
            <ProtectedHemoterapiaRoute>
              <DonantesHemoterapia />
            </ProtectedHemoterapiaRoute>
          }
        />
        <Route 
          path="/hemoterapia/historial" 
          element={
            <ProtectedHemoterapiaRoute>
              <HistorialDonantes />
            </ProtectedHemoterapiaRoute>
          } 
        />
        <Route 
          path="/laboratorio/dashboard" 
          element={
            <ProtectedLaboratorioRoute>
              <LaboratorioDashboard />
            </ProtectedLaboratorioRoute>
          } 
        />
        <Route 
          path="/laboratorio/turnos" 
          element={
            <ProtectedLaboratorioRoute>
              <GestionTurnosLaboratorio />
            </ProtectedLaboratorioRoute>
          } 
        />
        <Route 
          path="/laboratorio/ordenes" 
          element={
            <ProtectedLaboratorioRoute>
              <GestionOrdenesLaboratorio />
            </ProtectedLaboratorioRoute>
          } 
        />
        <Route 
          path="/enfermeria-guardia/dashboard" 
          element={
            <ProtectedEnfermeriaGuardiaRoute>
              <DashboardEnfermeriaGuardia />
            </ProtectedEnfermeriaGuardiaRoute>
          } 
        />
        <Route 
          path="/enfermeria-guardia/signos-vitales" 
          element={
            <ProtectedEnfermeriaGuardiaRoute>
              <GestionSignosVitales />
            </ProtectedEnfermeriaGuardiaRoute>
          } 
        />
        <Route 
          path="/enfermeria-guardia/signos-vitales/:pacienteId" 
          element={
            <ProtectedEnfermeriaGuardiaRoute>
              <GestionSignosVitales />
            </ProtectedEnfermeriaGuardiaRoute>
          } 
        />
        <Route 
          path="/enfermeria-guardia/inyectables-pendientes" 
          element={
            <ProtectedEnfermeriaGuardiaRoute>
              <InyectablesPendientes />
            </ProtectedEnfermeriaGuardiaRoute>
          } 
        />
        <Route 
          path="/enfermeria-guardia/historial-inyectables" 
          element={
            <ProtectedEnfermeriaGuardiaRoute>
              <HistorialInyectables />
            </ProtectedEnfermeriaGuardiaRoute>
          } 
        />
        
        {/* Rutas de Médico de Guardia */}
                    <Route
              path="/medico-guardia/dashboard"
              element={
                <ProtectedMedicoGuardiaRoute>
                  <DashboardMedicoGuardia />
                </ProtectedMedicoGuardiaRoute>
              }
            />
            <Route
              path="/medico-guardia/indicaciones/:ingresoId"
              element={
                <ProtectedMedicoGuardiaRoute>
                  <IndicacionesMedicoGuardia />
                </ProtectedMedicoGuardiaRoute>
              }
            />
            <Route
              path="/medico-guardia/historia-clinica"
              element={
                <ProtectedMedicoGuardiaRoute>
                  <MedicoGuardiaHistoriaClinica />
                </ProtectedMedicoGuardiaRoute>
              }
            />
            <Route
              path="/medico-guardia/historia-clinica/:pacienteId"
              element={
                <ProtectedMedicoGuardiaRoute>
                  <HistoriaClinicaPaciente />
                </ProtectedMedicoGuardiaRoute>
              }
            />

        {/* Rutas de Médico de Terapia Intensiva */}
        <Route
          path="/medico-terapia/dashboard"
          element={
            <ProtectedMedicoTerapiaRoute>
              <DashboardTerapiaIntensiva />
            </ProtectedMedicoTerapiaRoute>
          }
        />
        
        <Route
          path="/medico-terapia/pacientes"
          element={
            <ProtectedMedicoTerapiaRoute>
              <PacientesUTI />
            </ProtectedMedicoTerapiaRoute>
          }
        />
        
        <Route
          path="/medico-terapia/camas"
          element={
            <ProtectedMedicoTerapiaRoute>
              <GestionCamasUTI />
            </ProtectedMedicoTerapiaRoute>
          }
        />
        
        <Route
          path="/medico-terapia/indicaciones"
          element={
            <ProtectedMedicoTerapiaRoute>
              <IndicacionesMedicasUTI />
            </ProtectedMedicoTerapiaRoute>
          }
        />
        
        <Route
          path="/medico-terapia/historia-clinica"
          element={
            <ProtectedMedicoTerapiaRoute>
              <MedicoUTIHistoriaClinica />
            </ProtectedMedicoTerapiaRoute>
          }
        />
        
        <Route
          path="/medico-terapia/historia-clinica/:pacienteId"
          element={
            <ProtectedMedicoTerapiaRoute>
              <MedicoUTIHistoriaClinicaDetalle />
            </ProtectedMedicoTerapiaRoute>
          }
        />
        
        <Route
          path="/medico-terapia/historial"
          element={
            <ProtectedMedicoTerapiaRoute>
              <HistorialUTI />
            </ProtectedMedicoTerapiaRoute>
          }
        />
        
        <Route
          path="/medico-terapia/ingreso"
          element={
            <ProtectedMedicoTerapiaRoute>
              <FormularioIngresoUTI />
            </ProtectedMedicoTerapiaRoute>
          }
        />
        
        <Route 
          path="/imagenes/dashboard" 
          element={
            <ProtectedImagenesRoute>
              <ImagenesDashboard />
            </ProtectedImagenesRoute>
          } 
        />
        
        {/* Rutas de Imágenes */}
        <Route 
          path="/imagenes/turnos" 
          element={
            <ProtectedImagenesRoute>
              <GestionTurnosImagenes />
            </ProtectedImagenesRoute>
          } 
        />
        <Route
          path="/imagenes/registro"
          element={
            <ProtectedImagenesRoute>
              <RegistroAgendaImagenes />
            </ProtectedImagenesRoute>
          }
        />
        <Route 
          path="/imagenes/ordenes" 
          element={
            <ProtectedImagenesRoute>
              <GestionOrdenesImagenes />
            </ProtectedImagenesRoute>
          } 
        />
        <Route
          path="/imagenes/:slug"
          element={
            <ProtectedImagenesRoute>
              <ListadoEstudioImagen />
            </ProtectedImagenesRoute>
          }
        />

        <Route
          path="/medico/solicitar-imagenes"
          element={
            <ProtectedMedicoRoute>
              <SolicitarEstudioImagen />
            </ProtectedMedicoRoute>
          }
        />
        <Route
          path="/medico-guardia/solicitar-imagenes"
          element={
            <ProtectedMedicoGuardiaRoute>
              <SolicitarEstudioImagen />
            </ProtectedMedicoGuardiaRoute>
          }
        />
        
        <Route 
          path="/vacunacion/dashboard" 
          element={
            <ProtectedVacunacionRoute>
              <VacunacionDashboard />
            </ProtectedVacunacionRoute>
          } 
        />
        <Route 
          path="/vacunacion/buscar-paciente" 
          element={
            <ProtectedVacunacionRoute>
              <BuscarPacienteVacunacion />
            </ProtectedVacunacionRoute>
          } 
        />
        <Route 
          path="/vacunacion/aplicar-vacuna" 
          element={
            <ProtectedVacunacionRoute>
              <AplicarVacuna />
            </ProtectedVacunacionRoute>
          } 
        />

        <Route 
          path="/vacunacion/recordatorios" 
          element={
            <ProtectedVacunacionRoute>
              <RecordatoriosVacunacion />
            </ProtectedVacunacionRoute>
          } 
        />
        <Route
          path="/vacunacion/control-stock"
          element={
            <ProtectedVacunacionRoute>
              <ControlStockVacunacion />
            </ProtectedVacunacionRoute>
          }
        />

        {/* Rutas de Farmacia */}
        <Route 
          path="/farmacia/dashboard" 
          element={
            <ProtectedFarmaciaRoute>
              <FarmaciaDashboard />
            </ProtectedFarmaciaRoute>
          } 
        />
        <Route 
          path="/farmacia/medicamentos" 
          element={
            <ProtectedFarmaciaRoute>
              <GestionMedicamentos />
            </ProtectedFarmaciaRoute>
          } 
        />
                 <Route 
           path="/farmacia/stock" 
           element={
             <ProtectedFarmaciaRoute>
               <ControlStockFarmacia />
             </ProtectedFarmaciaRoute>
           } 
         />
         
         <Route 
           path="/farmacia/movimientos" 
           element={
             <ProtectedFarmaciaRoute>
               <MovimientosFarmacia />
             </ProtectedFarmaciaRoute>
           } 
         />

        {/* Estadística */}
        <Route
          path="/estadistica/dashboard"
          element={
            <ProtectedEstadisticaRoute>
              <DashboardEstadistica />
            </ProtectedEstadisticaRoute>
          }
        />

          <Route
            path="/estadistica/maternidad"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasMaternidad />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/internacion"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasInternacion />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/uti"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasUTI />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/guardia"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasGuardia />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/vacunacion"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasVacunacion />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/consultorios"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasConsultorios />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/caps"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasCaps />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/cirugia"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasCirugia />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/laboratorio"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasLaboratorio />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/hemoterapia"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasHemoterapia />
              </ProtectedEstadisticaRoute>
            }
          />

          <Route
            path="/estadistica/obitos"
            element={
              <ProtectedEstadisticaRoute>
                <EstadisticasObitos />
              </ProtectedEstadisticaRoute>
            }
          />
         
         <Route 
           path="/farmacia/recetas" 
           element={
             <ProtectedFarmaciaRoute>
               <RecetasMedicas />
             </ProtectedFarmaciaRoute>
           } 
         />
         
         {/* Rutas del Médico */}
         <Route 
           path="/medico/generar-receta" 
           element={
             <ProtectedMedicoRoute>
               <GenerarReceta />
             </ProtectedMedicoRoute>
           } 
         />
         <Route 
           path="/medico/mis-recetas" 
           element={
             <ProtectedMedicoRoute>
               <MisRecetas />
             </ProtectedMedicoRoute>
           } 
         />
         
         {/* Rutas de Enfermería UTI */}
         <Route 
           path="/enfermeria-uti/dashboard" 
           element={
             <ProtectedEnfermeriaUTIRoute>
               <DashboardEnfermeriaUTI />
             </ProtectedEnfermeriaUTIRoute>
           } 
         />
         <Route 
           path="/enfermeria-uti/pacientes" 
           element={
             <ProtectedEnfermeriaUTIRoute>
               <PacientesEnfermeriaUTI />
             </ProtectedEnfermeriaUTIRoute>
           } 
         />
         <Route 
           path="/enfermeria-uti/indicaciones" 
           element={
             <ProtectedEnfermeriaUTIRoute>
               <IndicacionesEnfermeriaUTI />
             </ProtectedEnfermeriaUTIRoute>
           } 
         />
         
         {/* Rutas de Maternidad */}
         <Route 
           path="/maternidad/dashboard" 
           element={
             <ProtectedMaternidadRoute>
               <DashboardMaternidad />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/registrar-parto" 
           element={
             <ProtectedMaternidadRoute>
               <RegistrarParto />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/partos-activos" 
           element={
             <ProtectedMaternidadRoute>
               <PartosActivos />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/recien-nacidos" 
           element={
             <ProtectedMaternidadRoute>
               <RecienNacidos />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/dar-alta" 
           element={
             <ProtectedMaternidadRoute>
               <DarAlta />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/historial" 
           element={
             <ProtectedMaternidadRoute>
               <HistorialPartos />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/partos/:partoId/crear-rn" 
           element={
             <ProtectedMaternidadRoute>
               <CrearRecienNacido />
             </ProtectedMaternidadRoute>
           } 
         />
         {/* Rutas de Internaciones Pediátricas */}
         <Route 
           path="/maternidad/internaciones-pediatricas" 
           element={
             <ProtectedMaternidadRoute>
               <DashboardInternacionesPediatricas />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/internaciones-pediatricas/registrar" 
           element={
             <ProtectedMaternidadRoute>
               <RegistrarInternacionPediatrica />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/internaciones-pediatricas/activas" 
           element={
             <ProtectedMaternidadRoute>
               <InternacionesActivas />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/internaciones-pediatricas/:id" 
           element={
             <ProtectedMaternidadRoute>
               <DetalleInternacionPediatrica />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/internaciones-pediatricas/historial" 
           element={
             <ProtectedMaternidadRoute>
               <HistorialInternacionesPediatricas />
             </ProtectedMaternidadRoute>
           } 
         />
         <Route 
           path="/maternidad/internaciones-pediatricas/:id/dar-alta" 
           element={
             <ProtectedMaternidadRoute>
               <DarAltaPediatrica />
             </ProtectedMaternidadRoute>
           } 
         />
      </Routes>
    </Router>
  );
}

export default App;
