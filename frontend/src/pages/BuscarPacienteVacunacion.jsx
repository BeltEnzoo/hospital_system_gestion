import React, { useState } from 'react';
import SidebarVacunacion from '../components/SidebarVacunacion';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, Button, EmptyState } from '../components/ui';
import vStyles from '../styles/vacunacionPages.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const BuscarPacienteVacunacion = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('dni');
  const [paciente, setPaciente] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const buscarPaciente = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setError('Ingrese un DNI o nombre para buscar');
      return;
    }

    setLoading(true);
    setError('');
    setPaciente(null);
    setHistorial([]);

    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (searchType === 'dni') params.append('dni', searchTerm);
      else params.append('nombre', searchTerm);

      const response = await fetch(`${API}/vacunacion/buscar-paciente?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setPaciente(data);
        setSuccess('Paciente encontrado');
        cargarHistorial(data.id);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Paciente no encontrado');
      }
    } catch {
      setError('Error al buscar paciente');
    } finally {
      setLoading(false);
    }
  };

  const cargarHistorial = async (pacienteId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/vacunacion/historial/${pacienteId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setHistorial(await response.json());
      }
    } catch (err) {
      console.error('Error cargando historial:', err);
    }
  };

  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return 'N/A';
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad -= 1;
    return edad;
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return 'N/A';
    return new Date(fecha).toLocaleDateString('es-AR');
  };

  const formatearHora = (hora) => {
    if (!hora) return 'N/A';
    return hora.substring(0, 5);
  };

  return (
    <AppShell sidebar={<SidebarVacunacion />}>
      <div className={styles.container}>
        <PageHeader
          title="Buscar Paciente"
          subtitle="Consulte datos del paciente y su historial de vacunación"
        />

        <Card>
          <form onSubmit={buscarPaciente}>
            <div className={vStyles.searchRow}>
              <div className={vStyles.radioGroup}>
                <label>
                  <input
                    type="radio"
                    value="dni"
                    checked={searchType === 'dni'}
                    onChange={(e) => setSearchType(e.target.value)}
                  />
                  DNI
                </label>
                <label>
                  <input
                    type="radio"
                    value="nombre"
                    checked={searchType === 'nombre'}
                    onChange={(e) => setSearchType(e.target.value)}
                  />
                  Nombre
                </label>
              </div>
              <div className={vStyles.searchField}>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={searchType === 'dni' ? 'Ingrese DNI' : 'Ingrese nombre'}
                  className={styles.filterInput}
                />
              </div>
              <Button type="submit" disabled={loading}>
                {loading ? 'Buscando...' : 'Buscar'}
              </Button>
            </div>
          </form>

          {error && <p className={styles.errorMessage}>{error}</p>}
          {success && <p className={styles.successMessage}>{success}</p>}
        </Card>

        {paciente && (
          <Card title="Información del paciente">
            <div className={vStyles.pacienteGrid}>
              <div><strong>Nombre:</strong> {paciente.nombre_completo}</div>
              <div><strong>DNI:</strong> {paciente.dni}</div>
              <div><strong>Edad:</strong> {calcularEdad(paciente.fecha_nacimiento)} años</div>
              <div><strong>Sexo:</strong> {paciente.sexo || 'N/A'}</div>
              <div><strong>Teléfono:</strong> {paciente.telefono || 'N/A'}</div>
              <div><strong>Email:</strong> {paciente.email || 'N/A'}</div>
            </div>
          </Card>
        )}

        {paciente && (
          <Card title="Historial de vacunación">
            {historial.length === 0 ? (
              <EmptyState
                icon="💉"
                title="Sin vacunas registradas"
                message="Este paciente no tiene vacunas cargadas en el sistema"
              />
            ) : (
              <div className={vStyles.historialList}>
                {historial.map((vacuna) => (
                  <article key={vacuna.id} className={vStyles.vacunaItem}>
                    <div className={vStyles.vacunaItemHeader}>
                      <h4>{vacuna.tipo_vacuna}</h4>
                      <span className={vStyles.vacunaFecha}>
                        {formatearFecha(vacuna.fecha_aplicacion)}
                      </span>
                    </div>
                    <div className={vStyles.vacunaDetails}>
                      <div><strong>Hora:</strong> {formatearHora(vacuna.hora_aplicacion)}</div>
                      <div><strong>Lote:</strong> {vacuna.lote || 'N/A'}</div>
                      <div><strong>Lugar:</strong> {vacuna.lugar_aplicacion || 'N/A'}</div>
                      <div><strong>Profesional:</strong> {vacuna.profesional_nombre || 'N/A'}</div>
                      {vacuna.proxima_dosis_fecha && (
                        <div>
                          <strong>Próxima dosis:</strong>{' '}
                          {formatearFecha(vacuna.proxima_dosis_fecha)}
                        </div>
                      )}
                      {vacuna.observaciones && (
                        <div><strong>Observaciones:</strong> {vacuna.observaciones}</div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </Card>
        )}
      </div>
    </AppShell>
  );
};

export default BuscarPacienteVacunacion;
