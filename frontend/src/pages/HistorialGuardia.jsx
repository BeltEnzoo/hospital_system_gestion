import React, { useEffect, useState } from 'react';
import SidebarGuardia from '../components/SidebarGuardia';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner, EmptyState } from '../components/ui';
import gStyles from '../styles/guardiaPages.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const HistorialGuardia = () => {
  const [ingresos, setIngresos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroPaciente, setFiltroPaciente] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

  useEffect(() => {
    const fetchIngresos = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/ingresos-guardia`);
        const data = await res.json();
        setIngresos(data);
      } catch (err) {
        setIngresos([]);
      } finally {
        setLoading(false);
      }
    };
    fetchIngresos();
  }, []);

  // Filtrar ingresos según los filtros
  const ingresosFiltrados = ingresos.filter(ing => {
    let ok = true;
    if (filtroFecha) {
      const fechaIngreso = new Date(ing.fecha_ingreso);
      const fechaFiltro = new Date(filtroFecha);
      ok = ok && fechaIngreso.getFullYear() === fechaFiltro.getFullYear() &&
        fechaIngreso.getMonth() === fechaFiltro.getMonth() &&
        fechaIngreso.getDate() === fechaFiltro.getDate();
    }
    if (filtroPaciente) {
      const texto = filtroPaciente.toLowerCase();
      ok = ok && (
        ing.nombre_completo.toLowerCase().includes(texto) ||
        String(ing.dni).includes(texto)
      );
    }
    if (filtroEstado) {
      if (filtroEstado === 'finalizado_si') ok = ok && ing.finalizado;
      else if (filtroEstado === 'finalizado_no') ok = ok && !ing.finalizado;
      else ok = ok && ing.estado === filtroEstado;
    }
    return ok;
  });

  // Calcular estadísticas
  const stats = {
    total: ingresos.length,
    finalizados: ingresos.filter(ing => ing.finalizado).length,
    activos: ingresos.filter(ing => !ing.finalizado).length,
    alta: ingresos.filter(ing => ing.estado === 'alta').length,
    internados: ingresos.filter(ing => ing.estado === 'internado').length,
    urgenciaAlta: ingresos.filter(ing => ing.nivel_urgencia === 'alta').length,
    urgenciaMedia: ingresos.filter(ing => ing.nivel_urgencia === 'media').length,
    urgenciaBaja: ingresos.filter(ing => ing.nivel_urgencia === 'baja').length
  };

  // Función para obtener color de urgencia
  const getUrgenciaColor = (urgencia) => {
    switch (urgencia) {
      case 'alta': return gStyles.urgenciaAlta;
      case 'media': return gStyles.urgenciaMedia;
      case 'baja': return gStyles.urgenciaBaja;
      default: return gStyles.urgenciaBaja;
    }
  };

  // Función para obtener icono de urgencia
  const getUrgenciaIcon = (urgencia) => {
    switch (urgencia) {
      case 'alta': return '🚨';
      case 'media': return '⚠️';
      case 'baja': return '✅';
      default: return '✅';
    }
  };

  // Función para obtener icono de estado
  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'en_espera': return '⏳';
      case 'en_atencion': return '👨‍⚕️';
      case 'alta': return '✅';
      case 'internado': return '🏥';
      case 'cirugia': return '🔪';
      case 'terapia_intensiva': return '💉';
      case 'fallecido': return '💀';
      default: return '❓';
    }
  };

  // Función para limpiar filtros
  const limpiarFiltros = () => {
    setFiltroFecha('');
    setFiltroPaciente('');
    setFiltroEstado('');
  };

  return (
    <AppShell sidebar={<SidebarGuardia />}>
      <div className={styles.container}>
        <PageHeader
          title="Historial de ingresos de guardia"
          subtitle="Registro completo de atenciones en guardia"
          meta={new Date().toLocaleDateString('es-AR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        />

        <div className={styles.statsGrid}>
          <StatCard icon="📊" value={stats.total} label="Total ingresos" />
          <StatCard icon="✅" value={stats.finalizados} label="Finalizados" />
          <StatCard icon="⏳" value={stats.activos} label="Activos" />
          <StatCard icon="🏥" value={stats.internados} label="Internados" />
        </div>

        <div className={gStyles.urgenciasGrid}>
          <div className={`${gStyles.urgenciaCard} ${gStyles.urgenciaAlta}`}>
            <div className={gStyles.urgenciaIcon}>🚨</div>
            <div className={gStyles.urgenciaInfo}>
              <div className={gStyles.urgenciaValue}>{stats.urgenciaAlta}</div>
              <div className={gStyles.urgenciaLabel}>Alta urgencia</div>
            </div>
          </div>
          <div className={`${gStyles.urgenciaCard} ${gStyles.urgenciaMedia}`}>
            <div className={gStyles.urgenciaIcon}>⚠️</div>
            <div className={gStyles.urgenciaInfo}>
              <div className={gStyles.urgenciaValue}>{stats.urgenciaMedia}</div>
              <div className={gStyles.urgenciaLabel}>Media urgencia</div>
            </div>
          </div>
          <div className={`${gStyles.urgenciaCard} ${gStyles.urgenciaBaja}`}>
            <div className={gStyles.urgenciaIcon}>✅</div>
            <div className={gStyles.urgenciaInfo}>
              <div className={gStyles.urgenciaValue}>{stats.urgenciaBaja}</div>
              <div className={gStyles.urgenciaLabel}>Baja urgencia</div>
            </div>
          </div>
        </div>

        <Card title="Filtros de búsqueda" description="Filtra el historial por fecha, paciente o estado">
            <div className={styles.filtrosContainer}>
              <div className={styles.filtrosGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="filtroFecha">Fecha</label>
                  <input 
                    type="date" 
                    id="filtroFecha"
                    value={filtroFecha} 
                    onChange={e => setFiltroFecha(e.target.value)}
                    className={styles.filterInput}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="filtroPaciente">Paciente</label>
                  <input 
                    type="text" 
                    id="filtroPaciente"
                    placeholder="Nombre o DNI" 
                    value={filtroPaciente} 
                    onChange={e => setFiltroPaciente(e.target.value)}
                    className={styles.filterInput}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="filtroEstado">Estado</label>
                  <select 
                    id="filtroEstado"
                    value={filtroEstado} 
                    onChange={e => setFiltroEstado(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="">Todos los estados</option>
                    <option value="en_espera">⏳ En espera</option>
                    <option value="en_atencion">👨‍⚕️ En atención</option>
                    <option value="alta">✅ Alta</option>
                    <option value="internado">🏥 Internado</option>
                    <option value="cirugia">🔪 Cirugía</option>
                    <option value="terapia_intensiva">💉 Terapia intensiva</option>
                    <option value="fallecido">💀 Fallecido</option>
                    <option value="finalizado_si">✅ Finalizado</option>
                    <option value="finalizado_no">⏳ No finalizado</option>
                  </select>
                </div>
              </div>
              <div className={styles.filtrosActions}>
                <Button variant="secondary" onClick={limpiarFiltros}>
                  Limpiar filtros
                </Button>
                <div className={styles.resultadosCount}>
                  {ingresosFiltrados.length} de {ingresos.length} resultados
                </div>
              </div>
            </div>
        </Card>

        <Card title="Historial completo" description="Registro detallado de todos los ingresos de guardia">
            {loading ? (
              <LoadingSpinner message="Cargando historial..." />
            ) : ingresosFiltrados.length === 0 ? (
              <EmptyState
                icon="📋"
                title="No se encontraron registros"
                message="No hay ingresos que coincidan con los filtros aplicados"
              />
            ) : (
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Paciente</th>
                      <th>Fecha y Hora</th>
                      <th>Motivo</th>
                      <th>Urgencia</th>
                      <th>Médico</th>
                      <th>Estado</th>
                      <th>Finalizado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ingresosFiltrados.map(ing => (
                      <tr key={ing.id} className={ing.finalizado ? gStyles.rowFinalizado : ''}>
                        <td>
                          <div className={gStyles.patientCell}>
                            <strong>{ing.nombre_completo}</strong>
                            {ing.dni && <span className={gStyles.cellDni}>DNI: {ing.dni}</span>}
                          </div>
                        </td>
                        <td>
                          <div className={gStyles.timeCell}>
                            {new Date(ing.fecha_ingreso).toLocaleDateString('es-AR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                            <br />
                            <span className={gStyles.timeHour}>
                              {new Date(ing.fecha_ingreso).toLocaleTimeString('es-AR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className={gStyles.motivoCell}>
                            {ing.motivo_consulta}
                          </div>
                        </td>
                        <td>
                          <span className={`${gStyles.urgenciaBadge} ${getUrgenciaColor(ing.nivel_urgencia)}`}>
                            {getUrgenciaIcon(ing.nivel_urgencia)} {ing.nivel_urgencia}
                          </span>
                        </td>
                        <td>
                          <div className={gStyles.medicoCell}>
                            {ing.medico_nombre ? (
                              <>
                                <strong>{ing.medico_nombre}</strong>
                                {ing.medico_especialidad && <span className={gStyles.especialidad}>{ing.medico_especialidad}</span>}
                              </>
                            ) : (
                              <span className={gStyles.noMedico}>Sin asignar</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className={gStyles.estadoBadge}>
                            {getEstadoIcon(ing.estado)} {ing.estado?.replace('_', ' ') || 'Sin estado'}
                          </span>
                        </td>
                        <td>
                          <span className={`${gStyles.finalizadoBadge} ${ing.finalizado ? gStyles.finalizadoSi : gStyles.finalizadoNo}`}>
                            {ing.finalizado ? '✅ Sí' : '⏳ No'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </Card>
      </div>
    </AppShell>
  );
};

export default HistorialGuardia; 
