import React, { useState, useEffect } from 'react';
import SidebarMedicoUTI from '../components/SidebarMedicoUTI';
import styles from './HistorialUTI.module.css';

const HistorialUTI = () => {
  const [historial, setHistorial] = useState([]);
  const [filtros, setFiltros] = useState({
    fechaInicio: '',
    fechaFin: '',
    estado: 'todos',
    cama: 'todas',
    medico: 'todos',
    busqueda: ''
  });
  const [selectedPaciente, setSelectedPaciente] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Datos simulados del historial UTI
    const historialSimulado = [
      {
        id: 1,
        paciente: {
          id: 1,
          nombre: 'María González',
          dni: '12345678',
          edad: 65
        },
        cama: 1,
        diagnostico: 'Neumonía severa',
        medico: 'Dr. Carlos Ruiz',
        fechaIngreso: '2024-01-15 08:30',
        fechaEgreso: '2024-01-20 14:45',
        duracion: '5 días, 6 horas, 15 minutos',
        estadoEgreso: 'Alta médica',
        motivoEgreso: 'Mejoría clínica significativa',
        indicaciones: [
          'Noradrenalina 0.1 mcg/kg/min - 3 días',
          'Furosemida 40mg cada 12h - 5 días',
          'Oxigenoterapia continua - 4 días'
        ],
        procedimientos: [
          'Intubación orotraqueal',
          'Catéter central',
          'Sonda vesical',
          'Radiografía de tórax diaria'
        ],
        complicaciones: [
          'Hipotensión severa (resuelta)',
          'Fiebre persistente (resuelta)'
        ],
        signosVitalesFinales: {
          presionSistolica: 120,
          presionDiastolica: 80,
          frecuenciaCardiaca: 75,
          temperatura: 36.5,
          saturacionOxigeno: 98
        },
        notas: 'Paciente respondió bien al tratamiento. Evolución favorable sin complicaciones mayores.'
      },
      {
        id: 2,
        paciente: {
          id: 2,
          nombre: 'Juan Pérez',
          dni: '87654321',
          edad: 72
        },
        cama: 2,
        diagnostico: 'Infarto agudo de miocardio',
        medico: 'Dra. Ana Martínez',
        fechaIngreso: '2024-01-14 15:45',
        fechaEgreso: '2024-01-18 10:20',
        duracion: '3 días, 18 horas, 35 minutos',
        estadoEgreso: 'Traslado a cardiología',
        motivoEgreso: 'Estabilización hemodinámica',
        indicaciones: [
          'Morfina 2mg cada 4h - 2 días',
          'Aspirina 100mg diario - 4 días',
          'Clopidogrel 75mg diario - 4 días'
        ],
        procedimientos: [
          'Cateterismo cardíaco',
          'Angioplastia con stent',
          'Monitorización cardíaca continua'
        ],
        complicaciones: [
          'Arritmia ventricular (resuelta)'
        ],
        signosVitalesFinales: {
          presionSistolica: 110,
          presionDiastolica: 70,
          frecuenciaCardiaca: 65,
          temperatura: 36.8,
          saturacionOxigeno: 96
        },
        notas: 'Intervención exitosa. Paciente estable para traslado a unidad especializada.'
      },
      {
        id: 3,
        paciente: {
          id: 3,
          nombre: 'Carmen López',
          dni: '11223344',
          edad: 58
        },
        cama: 3,
        diagnostico: 'Sepsis de origen urinario',
        medico: 'Dr. Miguel Torres',
        fechaIngreso: '2024-01-16 02:15',
        fechaEgreso: '2024-01-22 09:30',
        duracion: '6 días, 7 horas, 15 minutos',
        estadoEgreso: 'Alta médica',
        motivoEgreso: 'Resolución del cuadro séptico',
        indicaciones: [
          'Vancomicina 1g cada 12h - 7 días',
          'Piperacilina/Tazobactam 4.5g cada 8h - 5 días',
          'Norepinefrina 0.05 mcg/kg/min - 3 días'
        ],
        procedimientos: [
          'Hemodiálisis (3 sesiones)',
          'Catéter central',
          'Cultivos seriados',
          'Ecocardiograma'
        ],
        complicaciones: [
          'Insuficiencia renal aguda (resuelta)',
          'Shock séptico (resuelto)'
        ],
        signosVitalesFinales: {
          presionSistolica: 100,
          presionDiastolica: 60,
          frecuenciaCardiaca: 85,
          temperatura: 36.2,
          saturacionOxigeno: 94
        },
        notas: 'Cuadro séptico resuelto completamente. Función renal recuperada.'
      },
      {
        id: 4,
        paciente: {
          id: 4,
          nombre: 'Roberto Silva',
          dni: '55667788',
          edad: 45
        },
        cama: 4,
        diagnostico: 'Trauma craneoencefálico severo',
        medico: 'Dr. Carlos Ruiz',
        fechaIngreso: '2024-01-10 22:30',
        fechaEgreso: '2024-01-25 16:15',
        duracion: '14 días, 17 horas, 45 minutos',
        estadoEgreso: 'Traslado a rehabilitación',
        motivoEgreso: 'Estabilización neurológica',
        indicaciones: [
          'Mannitol 20% 100ml cada 6h - 10 días',
          'Fenitoína 100mg cada 8h - 14 días',
          'Midazolam 2mg/h - 7 días'
        ],
        procedimientos: [
          'Craneotomía descompresiva',
          'Monitorización de PIC',
          'Ventilación mecánica',
          'TAC cerebral seriado'
        ],
        complicaciones: [
          'Hidrocefalia (resuelta)',
          'Convulsiones (controladas)'
        ],
        signosVitalesFinales: {
          presionSistolica: 130,
          presionDiastolica: 85,
          frecuenciaCardiaca: 70,
          temperatura: 36.7,
          saturacionOxigeno: 97
        },
        notas: 'Paciente con recuperación neurológica lenta pero progresiva. Requiere rehabilitación intensiva.'
      }
    ];

    setHistorial(historialSimulado);
  }, []);

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'Alta médica': return styles.alta;
      case 'Traslado a cardiología': return styles.traslado;
      case 'Traslado a rehabilitación': return styles.traslado;
      case 'Fallecimiento': return styles.fallecimiento;
      default: return styles.traslado;
    }
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'Alta médica': return '✅';
      case 'Traslado a cardiología': return '🏥';
      case 'Traslado a rehabilitación': return '🏥';
      case 'Fallecimiento': return '❌';
      default: return '🏥';
    }
  };

  const historialFiltrado = historial.filter(registro => {
    const matchFechaInicio = !filtros.fechaInicio || registro.fechaIngreso >= filtros.fechaInicio;
    const matchFechaFin = !filtros.fechaFin || registro.fechaIngreso <= filtros.fechaFin;
    const matchEstado = filtros.estado === 'todos' || registro.estadoEgreso === filtros.estado;
    const matchCama = filtros.cama === 'todas' || registro.cama.toString() === filtros.cama;
    const matchMedico = filtros.medico === 'todos' || registro.medico === filtros.medico;
    const matchBusqueda = filtros.busqueda === '' || 
      registro.paciente.nombre.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      registro.paciente.dni.includes(filtros.busqueda) ||
      registro.diagnostico.toLowerCase().includes(filtros.busqueda.toLowerCase());
    
    return matchFechaInicio && matchFechaFin && matchEstado && matchCama && matchMedico && matchBusqueda;
  });

  const handleVerDetalle = (registro) => {
    setSelectedPaciente(registro);
    setShowModal(true);
  };

  const handleCerrarModal = () => {
    setShowModal(false);
    setSelectedPaciente(null);
  };

  const estadisticas = {
    total: historial.length,
    altas: historial.filter(h => h.estadoEgreso === 'Alta médica').length,
    traslados: historial.filter(h => h.estadoEgreso.includes('Traslado')).length,
    diasPromedio: Math.round(historial.reduce((acc, h) => {
      const dias = parseInt(h.duracion.split(' ')[0]);
      return acc + dias;
    }, 0) / historial.length)
  };

  return (
    <div className={styles.pageContainer}>
      <SidebarMedicoUTI />
      <main className={styles.mainContent}>
        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.titleSection}>
              <h1 className={styles.title}>📝 Historial UTI</h1>
              <p className={styles.subtitle}>Registro completo de pacientes que estuvieron en Terapia Intensiva</p>
            </div>
            <div className={styles.exportButton}>
              <button className={styles.exportBtn}>
                📊 Exportar Reporte
              </button>
            </div>
          </div>

          {/* Estadísticas */}
          <div className={styles.statsContainer}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>📋</div>
              <div className={styles.statContent}>
                <span className={styles.statNumber}>{estadisticas.total}</span>
                <span className={styles.statLabel}>Total Pacientes</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>✅</div>
              <div className={styles.statContent}>
                <span className={styles.statNumber}>{estadisticas.altas}</span>
                <span className={styles.statLabel}>Altas Médicas</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>🏥</div>
              <div className={styles.statContent}>
                <span className={styles.statNumber}>{estadisticas.traslados}</span>
                <span className={styles.statLabel}>Traslados</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>📅</div>
              <div className={styles.statContent}>
                <span className={styles.statNumber}>{estadisticas.diasPromedio}</span>
                <span className={styles.statLabel}>Días Promedio</span>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className={styles.filtersContainer}>
            <div className={styles.filters}>
              <div className={styles.filterGroup}>
                <label>Fecha Inicio:</label>
                <input
                  type="date"
                  value={filtros.fechaInicio}
                  onChange={(e) => setFiltros({...filtros, fechaInicio: e.target.value})}
                  className={styles.filterInput}
                />
              </div>

              <div className={styles.filterGroup}>
                <label>Fecha Fin:</label>
                <input
                  type="date"
                  value={filtros.fechaFin}
                  onChange={(e) => setFiltros({...filtros, fechaFin: e.target.value})}
                  className={styles.filterInput}
                />
              </div>

              <div className={styles.filterGroup}>
                <label>Estado Egreso:</label>
                <select 
                  value={filtros.estado} 
                  onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
                  className={styles.filterSelect}
                >
                  <option value="todos">Todos</option>
                  <option value="Alta médica">Alta médica</option>
                  <option value="Traslado a cardiología">Traslado a cardiología</option>
                  <option value="Traslado a rehabilitación">Traslado a rehabilitación</option>
                  <option value="Fallecimiento">Fallecimiento</option>
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Cama:</label>
                <select 
                  value={filtros.cama} 
                  onChange={(e) => setFiltros({...filtros, cama: e.target.value})}
                  className={styles.filterSelect}
                >
                  <option value="todas">Todas</option>
                  <option value="1">Cama 1</option>
                  <option value="2">Cama 2</option>
                  <option value="3">Cama 3</option>
                  <option value="4">Cama 4</option>
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Médico:</label>
                <select 
                  value={filtros.medico} 
                  onChange={(e) => setFiltros({...filtros, medico: e.target.value})}
                  className={styles.filterSelect}
                >
                  <option value="todos">Todos</option>
                  <option value="Dr. Carlos Ruiz">Dr. Carlos Ruiz</option>
                  <option value="Dra. Ana Martínez">Dra. Ana Martínez</option>
                  <option value="Dr. Miguel Torres">Dr. Miguel Torres</option>
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Búsqueda:</label>
                <input
                  type="text"
                  placeholder="Nombre, DNI o diagnóstico..."
                  value={filtros.busqueda}
                  onChange={(e) => setFiltros({...filtros, busqueda: e.target.value})}
                  className={styles.searchInput}
                />
              </div>
            </div>
          </div>

          {/* Lista de Historial */}
          <div className={styles.historialContainer}>
            <h2 className={styles.sectionTitle}>Registros de Pacientes UTI</h2>
            <div className={styles.historialList}>
              {historialFiltrado.map(registro => (
                <div key={registro.id} className={styles.historialCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.pacienteInfo}>
                      <h3 className={styles.pacienteNombre}>{registro.paciente.nombre}</h3>
                      <p className={styles.pacienteDatos}>
                        DNI: {registro.paciente.dni} | Edad: {registro.paciente.edad} años | Cama #{registro.cama}
                      </p>
                    </div>
                    <div className={`${styles.estadoBadge} ${getEstadoColor(registro.estadoEgreso)}`}>
                      <span className={styles.estadoIcon}>{getEstadoIcon(registro.estadoEgreso)}</span>
                      <span className={styles.estadoText}>{registro.estadoEgreso}</span>
                    </div>
                  </div>

                  <div className={styles.cardBody}>
                    <div className={styles.infoGrid}>
                      <div className={styles.infoItem}>
                        <span className={styles.infoLabel}>Diagnóstico:</span>
                        <span className={styles.infoValue}>{registro.diagnostico}</span>
                      </div>
                      <div className={styles.infoItem}>
                        <span className={styles.infoLabel}>Médico:</span>
                        <span className={styles.infoValue}>{registro.medico}</span>
                      </div>
                      <div className={styles.infoItem}>
                        <span className={styles.infoLabel}>Ingreso:</span>
                        <span className={styles.infoValue}>{registro.fechaIngreso}</span>
                      </div>
                      <div className={styles.infoItem}>
                        <span className={styles.infoLabel}>Egreso:</span>
                        <span className={styles.infoValue}>{registro.fechaEgreso}</span>
                      </div>
                      <div className={styles.infoItem}>
                        <span className={styles.infoLabel}>Duración:</span>
                        <span className={styles.infoValue}>{registro.duracion}</span>
                      </div>
                      <div className={styles.infoItem}>
                        <span className={styles.infoLabel}>Motivo:</span>
                        <span className={styles.infoValue}>{registro.motivoEgreso}</span>
                      </div>
                    </div>

                    <div className={styles.resumenSection}>
                      <div className={styles.resumenItem}>
                        <span className={styles.resumenLabel}>Indicaciones:</span>
                        <span className={styles.resumenValue}>{registro.indicaciones.length} medicamentos</span>
                      </div>
                      <div className={styles.resumenItem}>
                        <span className={styles.resumenLabel}>Procedimientos:</span>
                        <span className={styles.resumenValue}>{registro.procedimientos.length} realizados</span>
                      </div>
                      <div className={styles.resumenItem}>
                        <span className={styles.resumenLabel}>Complicaciones:</span>
                        <span className={styles.resumenValue}>
                          {registro.complicaciones.length > 0 ? `${registro.complicaciones.length} registradas` : 'Ninguna'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.cardFooter}>
                    <button 
                      className={styles.verDetalleButton}
                      onClick={() => handleVerDetalle(registro)}
                    >
                      👁️ Ver Detalle Completo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Modal de Detalle */}
          {showModal && selectedPaciente && (
            <div className={styles.modalOverlay} onClick={handleCerrarModal}>
              <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                  <h2>Historial Completo - {selectedPaciente.paciente.nombre}</h2>
                  <button className={styles.closeButton} onClick={handleCerrarModal}>×</button>
                </div>
                <div className={styles.modalBody}>
                  <div className={styles.detalleGrid}>
                    <div className={styles.detalleSection}>
                      <h3>Información del Paciente</h3>
                      <p><strong>Nombre:</strong> {selectedPaciente.paciente.nombre}</p>
                      <p><strong>DNI:</strong> {selectedPaciente.paciente.dni}</p>
                      <p><strong>Edad:</strong> {selectedPaciente.paciente.edad} años</p>
                      <p><strong>Cama:</strong> #{selectedPaciente.cama}</p>
                      <p><strong>Diagnóstico:</strong> {selectedPaciente.diagnostico}</p>
                      <p><strong>Médico:</strong> {selectedPaciente.medico}</p>
                    </div>

                    <div className={styles.detalleSection}>
                      <h3>Período de Estancia</h3>
                      <p><strong>Ingreso:</strong> {selectedPaciente.fechaIngreso}</p>
                      <p><strong>Egreso:</strong> {selectedPaciente.fechaEgreso}</p>
                      <p><strong>Duración:</strong> {selectedPaciente.duracion}</p>
                      <p><strong>Estado Egreso:</strong> {selectedPaciente.estadoEgreso}</p>
                      <p><strong>Motivo:</strong> {selectedPaciente.motivoEgreso}</p>
                    </div>

                    <div className={styles.detalleSection}>
                      <h3>Signos Vitales Finales</h3>
                      <div className={styles.signosGrid}>
                        <div className={styles.signoItem}>
                          <span className={styles.signoLabel}>PA:</span>
                          <span className={styles.signoValue}>
                            {selectedPaciente.signosVitalesFinales.presionSistolica}/{selectedPaciente.signosVitalesFinales.presionDiastolica}
                          </span>
                        </div>
                        <div className={styles.signoItem}>
                          <span className={styles.signoLabel}>FC:</span>
                          <span className={styles.signoValue}>{selectedPaciente.signosVitalesFinales.frecuenciaCardiaca} bpm</span>
                        </div>
                        <div className={styles.signoItem}>
                          <span className={styles.signoLabel}>T°:</span>
                          <span className={styles.signoValue}>{selectedPaciente.signosVitalesFinales.temperatura}°C</span>
                        </div>
                        <div className={styles.signoItem}>
                          <span className={styles.signoLabel}>SpO2:</span>
                          <span className={styles.signoValue}>{selectedPaciente.signosVitalesFinales.saturacionOxigeno}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className={styles.detalleSection}>
                    <h3>Indicaciones Médicas</h3>
                    <ul className={styles.listaDetalle}>
                      {selectedPaciente.indicaciones.map((indicacion, index) => (
                        <li key={index}>{indicacion}</li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.detalleSection}>
                    <h3>Procedimientos Realizados</h3>
                    <ul className={styles.listaDetalle}>
                      {selectedPaciente.procedimientos.map((procedimiento, index) => (
                        <li key={index}>{procedimiento}</li>
                      ))}
                    </ul>
                  </div>

                  {selectedPaciente.complicaciones.length > 0 && (
                    <div className={styles.detalleSection}>
                      <h3>Complicaciones</h3>
                      <ul className={styles.listaDetalle}>
                        {selectedPaciente.complicaciones.map((complicacion, index) => (
                          <li key={index}>{complicacion}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className={styles.detalleSection}>
                    <h3>Notas Médicas</h3>
                    <p className={styles.notasTexto}>{selectedPaciente.notas}</p>
                  </div>
                </div>
                <div className={styles.modalFooter}>
                  <button className={styles.cancelButton} onClick={handleCerrarModal}>
                    Cerrar
                  </button>
                  <button className={styles.printButton}>
                    🖨️ Imprimir Historial
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default HistorialUTI;
