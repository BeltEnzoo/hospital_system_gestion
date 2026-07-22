import React, { useState, useEffect, useRef } from 'react';
import SidebarGuardia from '../components/SidebarGuardia';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, Button, LoadingSpinner, EmptyState } from '../components/ui';
import gStyles from '../styles/guardiaPages.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const camposPaciente = {
  nombre_completo: '',
  dni: '',
  sexo: '',
  fecha_nacimiento: '',
  direccion: '',
  obra_social: '',
  telefono: '',
  email: '',
  usuario: ''
};

const DashboardGuardia = () => {
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedPaciente, setSelectedPaciente] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [showFormNuevo, setShowFormNuevo] = useState(false);
  const [nuevoPaciente, setNuevoPaciente] = useState(camposPaciente);
  const [nuevoError, setNuevoError] = useState('');
  const [nuevoLoading, setNuevoLoading] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [urgencia, setUrgencia] = useState('');
  const [ingresoLoading, setIngresoLoading] = useState(false);
  const [ingresoError, setIngresoError] = useState('');
  const [ingresoSuccess, setIngresoSuccess] = useState('');
  const [ingresos, setIngresos] = useState([]);
  const [ingresosLoading, setIngresosLoading] = useState(false);
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const [medicosGuardia, setMedicosGuardia] = useState([]);
  const [medicoGuardiaId, setMedicoGuardiaId] = useState('');
  
  // Ref para el debounce
  const searchTimeoutRef = useRef(null);

  // Buscar pacientes con debounce
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    setSelectedPaciente(null);
    setShowFormNuevo(false);
    setShowResults(false);
    setSearchResults([]);

    // Limpiar timeout anterior
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Si el valor es muy corto, no buscar
    if (value.length < 2) {
      return;
    }

    // Nuevo timeout para debounce
    searchTimeoutRef.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await fetch(`${API}/usuarios?search=${encodeURIComponent(value)}`);
        const data = await res.json();
        setSearchResults(data);
        setShowResults(true);
      } catch (err) {
        setSearchResults([]);
        setShowResults(true);
      } finally {
        setSearchLoading(false);
      }
    }, 300); // 300ms de debounce
  };

  // Limpiar timeout al desmontar
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Función de búsqueda manual (mantener para compatibilidad)
  const handleBuscar = async (e) => {
    e.preventDefault();
    if (search.length < 2) return;
    
    setSearchLoading(true);
    try {
      const res = await fetch(`${API}/usuarios?search=${encodeURIComponent(search)}`);
      const data = await res.json();
      setSearchResults(data);
      setShowResults(true);
    } catch (err) {
      setSearchResults([]);
      setShowResults(true);
    } finally {
      setSearchLoading(false);
    }
  };

  // Seleccionar paciente
  const handleSelectPaciente = (paciente) => {
    setSelectedPaciente(paciente);
    setShowResults(false);
    setSearch(paciente.nombre_completo + (paciente.dni ? ` (${paciente.dni})` : ''));
    setShowFormNuevo(false);
  };

  // Mostrar formulario de nuevo paciente
  const handleShowNuevo = () => {
    setShowFormNuevo(true);
    setNuevoPaciente(camposPaciente);
    setNuevoError('');
  };

  // Manejar cambios en el formulario de nuevo paciente
  const handleNuevoChange = (e) => {
    setNuevoPaciente({ ...nuevoPaciente, [e.target.name]: e.target.value });
  };

  // Registrar nuevo paciente
  const handleRegistrarNuevo = async (e) => {
    e.preventDefault();
    setNuevoError('');
    setNuevoLoading(true);
    // Validación básica
    if (!nuevoPaciente.nombre_completo || !nuevoPaciente.dni || !nuevoPaciente.sexo || !nuevoPaciente.fecha_nacimiento || !nuevoPaciente.direccion || !nuevoPaciente.obra_social || !nuevoPaciente.telefono || !nuevoPaciente.email) {
      setNuevoError('Todos los campos son obligatorios');
      setNuevoLoading(false);
      return;
    }
    // Generar contraseña automática: 'hs' + últimos 4 dígitos del DNI
    const dniStr = String(nuevoPaciente.dni);
    const ultimos4 = dniStr.slice(-4);
    const contrasena = `hs${ultimos4}`;
    try {
      const res = await fetch(`${API}/usuarios/registrar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...nuevoPaciente, contrasena })
      });
      const data = await res.json();
      if (res.ok && data.usuario) {
        setSelectedPaciente(data.usuario);
        setShowFormNuevo(false);
        setSearch(data.usuario.nombre_completo + (data.usuario.dni ? ` (${data.usuario.dni})` : ''));
      } else {
        setNuevoError(data.message || 'Error al registrar paciente');
      }
    } catch (err) {
      setNuevoError('Error al conectar con el servidor');
    } finally {
      setNuevoLoading(false);
    }
  };

  // Cargar ingresos al montar y tras registrar
  const fetchIngresos = async () => {
    setIngresosLoading(true);
    try {
      const res = await fetch(`${API}/ingresos-guardia`);
      const data = await res.json();
      setIngresos(data);
    } catch (err) {
      setIngresos([]);
    } finally {
      setIngresosLoading(false);
    }
  };

  useEffect(() => {
    fetchIngresos();
    // Cargar médicos de guardia (sin filtrar por fecha)
    const fetchMedicosGuardia = async () => {
      try {
        const res = await fetch(`${API}/ingresos-guardia/medicos-guardia`);
        const data = await res.json();
        setMedicosGuardia(data);
      } catch (err) {
        setMedicosGuardia([]);
      }
    };
    fetchMedicosGuardia();
  }, []);

  // Registrar ingreso a guardia
  const handleRegistrarIngreso = async (e) => {
    e.preventDefault();
    setIngresoError('');
    setIngresoSuccess('');
    if (!selectedPaciente || !motivo.trim() || !urgencia || !medicoGuardiaId) {
      setIngresoError('Completa todos los campos.');
      return;
    }
    setIngresoLoading(true);
    try {
      const res = await fetch(`${API}/ingresos-guardia`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id: selectedPaciente.id,
          motivo_consulta: motivo,
          nivel_urgencia: urgencia,
          medico_id: medicoGuardiaId
        })
      });
      const data = await res.json();
      if (res.ok) {
        setIngresoSuccess('Ingreso registrado correctamente');
        setMotivo('');
        setUrgencia('');
        setMedicoGuardiaId('');
        fetchIngresos(); // Actualizar la tabla
      } else {
        setIngresoError(data.message || 'Error al registrar ingreso');
      }
    } catch (err) {
      setIngresoError('Error al conectar con el servidor');
    } finally {
      setIngresoLoading(false);
    }
  };

  // Filtrar ingresos del día actual
  const hoy = new Date();
  const esMismoDia = (fechaStr) => {
    const fecha = new Date(fechaStr);
    return fecha.getFullYear() === hoy.getFullYear() &&
      fecha.getMonth() === hoy.getMonth() &&
      fecha.getDate() === hoy.getDate();
  };
  const ingresosHoy = ingresos.filter(ing => esMismoDia(ing.fecha_ingreso));
  const ingresosMostrar = mostrarTodos ? ingresosHoy : ingresosHoy.slice(0, 3);

  // Calcular estadísticas
  const stats = {
    totalHoy: ingresosHoy.length,
    enEspera: ingresosHoy.filter(ing => ing.estado === 'en_espera').length,
    enAtencion: ingresosHoy.filter(ing => ing.estado === 'en_atencion').length,
    alta: ingresosHoy.filter(ing => ing.estado === 'alta').length,
    urgenciaAlta: ingresosHoy.filter(ing => ing.nivel_urgencia === 'alta').length,
    urgenciaMedia: ingresosHoy.filter(ing => ing.nivel_urgencia === 'media').length,
    urgenciaBaja: ingresosHoy.filter(ing => ing.nivel_urgencia === 'baja').length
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

  // Función para obtener color de estado
  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'en_espera': return gStyles.estadoEnEspera;
      case 'en_atencion': return gStyles.estadoEnAtencion;
      case 'alta': return gStyles.estadoAlta;
      case 'internado': return gStyles.estadoInternado;
      case 'cirugia': return gStyles.estadoCirugia;
      case 'terapia_intensiva': return gStyles.estadoTerapiaIntensiva;
      case 'fallecido': return gStyles.estadoFallecido;
      case 'finalizado': return gStyles.estadoAlta;
      default: return gStyles.estadoEnEspera;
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
      case 'finalizado': return '✅'; // Usar el mismo icono que "alta"
      default: return '⏳';
    }
  };

  // Función para obtener texto de estado
  const getEstadoText = (estado) => {
    switch (estado) {
      case 'en_espera': return 'En espera';
      case 'en_atencion': return 'En atención';
      case 'alta': return 'Alta';
      case 'internado': return 'Internado';
      case 'cirugia': return 'Cirugía';
      case 'terapia_intensiva': return 'Terapia intensiva';
      case 'fallecido': return 'Fallecido';
      case 'finalizado': return 'Finalizado';
      default: return 'En espera';
    }
  };

  return (
    <AppShell sidebar={<SidebarGuardia />}>
      <div className={styles.container}>
        <PageHeader
          title="Dashboard de Guardia"
          subtitle="Registro de ingresos y pacientes en espera"
          meta={hoy.toLocaleDateString('es-AR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        />

        <div className={styles.statsGrid}>
          <StatCard icon="👥" value={stats.totalHoy} label="Total hoy" />
          <StatCard icon="⏳" value={stats.enEspera} label="En espera" />
          <StatCard icon="👨‍⚕️" value={stats.enAtencion} label="En atención" />
          <StatCard icon="✅" value={stats.alta} label="Altas" />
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

        <Card title="Búsqueda de paciente" description="Busca un paciente existente o registra uno nuevo">
            <form className={gStyles.searchForm} onSubmit={handleBuscar} autoComplete="off">
              <div className={gStyles.searchInputGroup}>
                <input
                  type="text"
                  placeholder="Buscar por DNI, email o nombre..."
                  value={search}
                  onChange={handleSearchChange}
                  disabled={!!selectedPaciente}
                  autoComplete="off"
                  className={gStyles.searchInput}
                />
                <Button type="submit" disabled={searchLoading}>
                  {searchLoading ? 'Buscando…' : 'Buscar'}
                </Button>
              </div>
              
              {showResults && searchResults.length > 0 && (
                <div className={gStyles.searchResults}>
                  {searchResults.map(p => (
                    <div key={p.id} className={gStyles.searchResult} onClick={() => handleSelectPaciente(p)}>
                      <div className={gStyles.resultInfo}>
                        <strong>{p.nombre_completo}</strong>
                        {p.dni && <span className={gStyles.resultDni}>DNI: {p.dni}</span>}
                      </div>
                      <span className={gStyles.resultEmail}>{p.email}</span>
                    </div>
                  ))}
                </div>
              )}
              {showResults && searchResults.length === 0 && !searchLoading && (
                <div className={gStyles.noResults}>
                  <p>No se encontraron pacientes</p>
                  <Button type="button" variant="secondary" onClick={handleShowNuevo}>
                    Registrar nuevo paciente
                  </Button>
                </div>
              )}
              {searchLoading && <LoadingSpinner message="Buscando pacientes..." />}
            </form>

            {showFormNuevo && (
              <div className={gStyles.newPatientForm}>
                <div className={gStyles.formHeader}>
                  <h4>Registrar nuevo paciente</h4>
                  <button type="button" className={gStyles.closeBtn} onClick={() => setShowFormNuevo(false)} aria-label="Cerrar">✕</button>
                </div>
                <form onSubmit={handleRegistrarNuevo}>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label htmlFor="nombre_completo">Nombre completo</label>
                      <input name="nombre_completo" id="nombre_completo" placeholder="Ej: Juan Pérez" value={nuevoPaciente.nombre_completo} onChange={handleNuevoChange} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="dni">DNI</label>
                      <input name="dni" id="dni" placeholder="Ej: 12345678" value={nuevoPaciente.dni} onChange={handleNuevoChange} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="sexo">Sexo</label>
                      <select name="sexo" id="sexo" value={nuevoPaciente.sexo} onChange={handleNuevoChange} required>
                        <option value="">Seleccionar</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="fecha_nacimiento">Fecha de nacimiento</label>
                      <input name="fecha_nacimiento" id="fecha_nacimiento" type="date" value={nuevoPaciente.fecha_nacimiento} onChange={handleNuevoChange} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="direccion">Dirección</label>
                      <input name="direccion" id="direccion" placeholder="Ej: Calle 123" value={nuevoPaciente.direccion} onChange={handleNuevoChange} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="obra_social">Obra social</label>
                      <input name="obra_social" id="obra_social" placeholder="Ej: IOMA" value={nuevoPaciente.obra_social} onChange={handleNuevoChange} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="telefono">Teléfono</label>
                      <input name="telefono" id="telefono" placeholder="Ej: 2211234567" value={nuevoPaciente.telefono} onChange={handleNuevoChange} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="email">Email</label>
                      <input name="email" id="email" type="email" placeholder="Ej: paciente@email.com" value={nuevoPaciente.email} onChange={handleNuevoChange} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label htmlFor="usuario">Usuario (opcional)</label>
                      <input name="usuario" id="usuario" placeholder="Ej: juanperez" value={nuevoPaciente.usuario} onChange={handleNuevoChange} />
                    </div>
                  </div>
                  {nuevoError && <div className={styles.errorMessage}>{nuevoError}</div>}
                  <Button type="submit" disabled={nuevoLoading}>
                    {nuevoLoading ? 'Registrando...' : 'Registrar paciente'}
                  </Button>
                </form>
              </div>
            )}
        </Card>

        <Card title="Registrar ingreso a guardia" description="Completa los datos del ingreso del paciente">
            <form className={gStyles.ingresoForm} onSubmit={handleRegistrarIngreso}>
              <div className={gStyles.formRow}>
                <div className={`${styles.formGroup} ${gStyles.formRowFull}`}>
                  <label htmlFor="motivo">Motivo de consulta</label>
                  <textarea
                    id="motivo"
                    className={styles.formTextarea}
                    placeholder="Describa el motivo de la consulta..."
                    rows={4}
                    disabled={!selectedPaciente}
                    value={motivo}
                    onChange={e => setMotivo(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={gStyles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="urgencia">Nivel de urgencia</label>
                  <select
                    id="urgencia"
                    className={styles.filterSelect}
                    disabled={!selectedPaciente}
                    value={urgencia}
                    onChange={e => setUrgencia(e.target.value)}
                    required
                  >
                    <option value="">Seleccionar nivel</option>
                    <option value="alta">🚨 Alta Urgencia</option>
                    <option value="media">⚠️ Media Urgencia</option>
                    <option value="baja">✅ Baja Urgencia</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="medico_guardia">Médico de guardia</label>
                  <select
                    id="medico_guardia"
                    className={styles.filterSelect}
                    disabled={!selectedPaciente}
                    value={medicoGuardiaId}
                    onChange={e => setMedicoGuardiaId(e.target.value)}
                    required
                  >
                    <option value="">Seleccione un médico</option>
                    {medicosGuardia.map(medico => (
                      <option key={medico.id} value={medico.id}>
                        {medico.nombre} {medico.especialidad ? `(${medico.especialidad})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedPaciente && (
                <div className={gStyles.selectedPatient}>
                  <div className={gStyles.patientInfo}>
                    <span className={gStyles.patientLabel}>Paciente seleccionado:</span>
                    <span className={gStyles.patientName}>{selectedPaciente.nombre_completo}</span>
                    {selectedPaciente.dni && <span className={gStyles.patientDni}>({selectedPaciente.dni})</span>}
                  </div>
                  <div className={gStyles.autoStatusInfo}>
                    <span>El estado se asignará automáticamente como &quot;En espera&quot;</span>
                  </div>
                </div>
              )}

              {ingresoError && <div className={styles.errorMessage}>{ingresoError}</div>}
              {ingresoSuccess && <div className={styles.successMessage}>{ingresoSuccess}</div>}

              <Button disabled={!selectedPaciente || ingresoLoading} type="submit">
                {ingresoLoading ? 'Registrando...' : 'Registrar ingreso'}
              </Button>
            </form>
        </Card>

        <Card title="Pacientes en guardia" description="Estado actual de los pacientes ingresados hoy">
            {ingresosLoading ? (
              <LoadingSpinner message="Cargando ingresos..." />
            ) : ingresosHoy.length === 0 ? (
              <EmptyState
                icon="🏥"
                title="Sin ingresos registrados hoy"
                message="No hay pacientes ingresados en guardia en este momento"
              />
            ) : (
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Paciente</th>
                      <th>Hora Ingreso</th>
                      <th>Motivo</th>
                      <th>Urgencia</th>
                      <th>Médico</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ingresosMostrar.map(ing => (
                      <tr key={ing.id} className={ing.finalizado ? gStyles.rowFinalizado : ''}>
                        <td>
                          <div className={gStyles.patientCell}>
                            <strong>{ing.nombre_completo}</strong>
                            {ing.dni && <span className={gStyles.cellDni}>DNI: {ing.dni}</span>}
                          </div>
                        </td>
                        <td>
                          <div className={gStyles.timeCell}>
                            {new Date(ing.fecha_ingreso).toLocaleTimeString('es-AR', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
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
                            <span className={`${gStyles.estadoBadge} ${getEstadoColor(ing.estado)}`}>
                              {getEstadoIcon(ing.estado)} {getEstadoText(ing.estado)}
                            </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {ingresosHoy.length > 3 && (
                  <div className={gStyles.showMoreContainer}>
                    <Button variant="secondary" onClick={() => setMostrarTodos(m => !m)}>
                      {mostrarTodos ? 'Mostrar menos' : `Mostrar más (${ingresosHoy.length - 3} más)`}
                    </Button>
                  </div>
                )}
              </div>
            )}
        </Card>
      </div>
    </AppShell>
  );
};

export default DashboardGuardia; 
