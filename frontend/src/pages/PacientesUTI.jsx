import React, { useState, useEffect } from 'react';
import SidebarMedicoUTI from '../components/SidebarMedicoUTI';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button } from '../components/ui';
import uti from '../styles/utiPages.module.css';

const PacientesUTI = () => {
  const [pacientes, setPacientes] = useState([]);
  const [camas, setCamas] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedPaciente, setSelectedPaciente] = useState(null);
  const [filtros, setFiltros] = useState({
    estado: 'todos',
    cama: 'todas',
    busqueda: '',
  });

  useEffect(() => {
    const pacientesSimulados = [
      {
        id: 1,
        nombre: 'María González',
        dni: '12345678',
        edad: 65,
        diagnostico: 'Neumonía severa',
        cama: 1,
        estado: 'crítico',
        ingreso: '2024-01-15 08:30',
        medico: 'Dr. Carlos Ruiz',
        signosVitales: {
          presion: '90/60',
          frecuencia: 95,
          temperatura: 38.5,
          saturacion: 88,
        },
      },
      {
        id: 2,
        nombre: 'Juan Pérez',
        dni: '87654321',
        edad: 72,
        diagnostico: 'Infarto agudo',
        cama: 2,
        estado: 'estable',
        ingreso: '2024-01-14 15:45',
        medico: 'Dra. Ana Martínez',
        signosVitales: {
          presion: '120/80',
          frecuencia: 75,
          temperatura: 36.8,
          saturacion: 95,
        },
      },
      {
        id: 3,
        nombre: 'Carmen López',
        dni: '11223344',
        edad: 58,
        diagnostico: 'Sepsis',
        cama: 3,
        estado: 'crítico',
        ingreso: '2024-01-16 02:15',
        medico: 'Dr. Miguel Torres',
        signosVitales: {
          presion: '85/55',
          frecuencia: 110,
          temperatura: 39.2,
          saturacion: 85,
        },
      },
    ];

    const camasSimuladas = [
      { id: 1, numero: 1, estado: 'ocupada', paciente: 'María González' },
      { id: 2, numero: 2, estado: 'ocupada', paciente: 'Juan Pérez' },
      { id: 3, numero: 3, estado: 'ocupada', paciente: 'Carmen López' },
      { id: 4, numero: 4, estado: 'disponible', paciente: null },
    ];

    setPacientes(pacientesSimulados);
    setCamas(camasSimuladas);
  }, []);

  const getEstadoClass = (estado) => {
    if (estado === 'crítico') return uti.estadoCritico;
    if (estado === 'mejorando') return uti.estadoMejorando;
    return uti.estadoEstable;
  };

  const getEstadoIcon = (estado) => {
    if (estado === 'crítico') return '🔴';
    if (estado === 'estable') return '🟢';
    if (estado === 'mejorando') return '🟡';
    return '⚪';
  };

  const pacientesFiltrados = pacientes.filter((paciente) => {
    const matchEstado = filtros.estado === 'todos' || paciente.estado === filtros.estado;
    const matchCama = filtros.cama === 'todas' || paciente.cama.toString() === filtros.cama;
    const matchBusqueda =
      filtros.busqueda === '' ||
      paciente.nombre.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      paciente.dni.includes(filtros.busqueda) ||
      paciente.diagnostico.toLowerCase().includes(filtros.busqueda.toLowerCase());

    return matchEstado && matchCama && matchBusqueda;
  });

  const handleVerDetalle = (paciente) => {
    setSelectedPaciente(paciente);
    setShowModal(true);
  };

  const handleCerrarModal = () => {
    setShowModal(false);
    setSelectedPaciente(null);
  };

  return (
    <AppShell sidebar={<SidebarMedicoUTI />}>
      <div className={layout.container}>
        <PageHeader
          title="Pacientes UTI"
          subtitle="Gestión de pacientes en Terapia Intensiva"
        />

        <Card title="Filtros">
          <div className={layout.formGrid}>
            <div className={layout.formGroup}>
              <label>Estado</label>
              <select
                value={filtros.estado}
                onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
                className={layout.filterSelect}
              >
                <option value="todos">Todos</option>
                <option value="crítico">Crítico</option>
                <option value="estable">Estable</option>
                <option value="mejorando">Mejorando</option>
              </select>
            </div>
            <div className={layout.formGroup}>
              <label>Cama</label>
              <select
                value={filtros.cama}
                onChange={(e) => setFiltros({ ...filtros, cama: e.target.value })}
                className={layout.filterSelect}
              >
                <option value="todas">Todas</option>
                {camas.map((cama) => (
                  <option key={cama.id} value={cama.numero}>
                    Cama {cama.numero} - {cama.estado === 'disponible' ? 'Disponible' : 'Ocupada'}
                  </option>
                ))}
              </select>
            </div>
            <div className={layout.formGroup}>
              <label>Búsqueda</label>
              <input
                type="text"
                placeholder="Nombre, DNI o diagnóstico..."
                value={filtros.busqueda}
                onChange={(e) => setFiltros({ ...filtros, busqueda: e.target.value })}
                className={layout.filterInput}
              />
            </div>
          </div>
        </Card>

        <div className={layout.statsGrid}>
          <StatCard icon="👥" value={pacientes.length} label="Total pacientes" />
          <StatCard
            icon="🔴"
            value={pacientes.filter((p) => p.estado === 'crítico').length}
            label="Críticos"
          />
          <StatCard
            icon="🛏️"
            value={`${camas.filter((c) => c.estado === 'ocupada').length}/${camas.length}`}
            label="Camas ocupadas"
          />
        </div>

        <Card title="Lista de pacientes">
          <div className={uti.pacientesGrid}>
            {pacientesFiltrados.map((paciente) => (
              <div key={paciente.id} className={uti.pacienteCard}>
                <div className={uti.pacienteCardHeader}>
                  <div>
                    <h3>{paciente.nombre}</h3>
                    <p className={uti.pacienteSub}>DNI: {paciente.dni}</p>
                  </div>
                  <span className={`${uti.badge} ${getEstadoClass(paciente.estado)}`}>
                    {getEstadoIcon(paciente.estado)} {paciente.estado.toUpperCase()}
                  </span>
                </div>

                <div className={uti.detallesGrid}>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Edad</span>
                    <span className={uti.detalleValue}>{paciente.edad} años</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Cama</span>
                    <span className={uti.detalleValue}>#{paciente.cama}</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Diagnóstico</span>
                    <span className={uti.detalleValue}>{paciente.diagnostico}</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>Médico</span>
                    <span className={uti.detalleValue}>{paciente.medico}</span>
                  </div>
                </div>

                <div className={uti.detallesGrid}>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>PA</span>
                    <span className={uti.detalleValue}>{paciente.signosVitales.presion}</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>FC</span>
                    <span className={uti.detalleValue}>{paciente.signosVitales.frecuencia}</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>T°</span>
                    <span className={uti.detalleValue}>{paciente.signosVitales.temperatura}°C</span>
                  </div>
                  <div className={uti.detalleItem}>
                    <span className={uti.detalleLabel}>SpO2</span>
                    <span className={uti.detalleValue}>{paciente.signosVitales.saturacion}%</span>
                  </div>
                </div>

                <div className={uti.cardFooter}>
                  <Button type="button" variant="secondary" onClick={() => handleVerDetalle(paciente)}>
                    Ver detalle
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {showModal && selectedPaciente && (
        <div className={uti.modalOverlay} onClick={handleCerrarModal}>
          <div className={uti.modalPanel} onClick={(e) => e.stopPropagation()}>
            <div className={uti.modalHeader}>
              <h2>Detalle del paciente</h2>
              <button type="button" className={layout.closeButton} onClick={handleCerrarModal}>
                ×
              </button>
            </div>
            <div className={uti.modalBody}>
              <div className={uti.detallesGrid}>
                <div>
                  <h3>Información personal</h3>
                  <p>
                    <strong>Nombre:</strong> {selectedPaciente.nombre}
                  </p>
                  <p>
                    <strong>DNI:</strong> {selectedPaciente.dni}
                  </p>
                  <p>
                    <strong>Edad:</strong> {selectedPaciente.edad} años
                  </p>
                  <p>
                    <strong>Cama:</strong> #{selectedPaciente.cama}
                  </p>
                </div>
                <div>
                  <h3>Información médica</h3>
                  <p>
                    <strong>Diagnóstico:</strong> {selectedPaciente.diagnostico}
                  </p>
                  <p>
                    <strong>Médico:</strong> {selectedPaciente.medico}
                  </p>
                  <p>
                    <strong>Ingreso:</strong> {selectedPaciente.ingreso}
                  </p>
                  <p>
                    <strong>Estado:</strong> {selectedPaciente.estado}
                  </p>
                </div>
              </div>
              <h3>Signos vitales</h3>
              <div className={uti.detallesGrid}>
                <div className={uti.detalleItem}>
                  <span className={uti.detalleLabel}>Presión arterial</span>
                  <span className={uti.detalleValue}>{selectedPaciente.signosVitales.presion}</span>
                </div>
                <div className={uti.detalleItem}>
                  <span className={uti.detalleLabel}>Frecuencia cardíaca</span>
                  <span className={uti.detalleValue}>
                    {selectedPaciente.signosVitales.frecuencia} bpm
                  </span>
                </div>
                <div className={uti.detalleItem}>
                  <span className={uti.detalleLabel}>Temperatura</span>
                  <span className={uti.detalleValue}>
                    {selectedPaciente.signosVitales.temperatura}°C
                  </span>
                </div>
                <div className={uti.detalleItem}>
                  <span className={uti.detalleLabel}>Saturación O2</span>
                  <span className={uti.detalleValue}>
                    {selectedPaciente.signosVitales.saturacion}%
                  </span>
                </div>
              </div>
            </div>
            <div className={uti.modalFooter}>
              <Button type="button" variant="secondary">
                Editar paciente
              </Button>
              <Button type="button" variant="secondary">
                Actualizar signos
              </Button>
              <Button type="button" variant="danger">
                Dar de alta
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default PacientesUTI;
