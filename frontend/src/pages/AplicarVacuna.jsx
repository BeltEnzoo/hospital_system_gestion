import React, { useState } from 'react';
import SidebarVacunacion from '../components/SidebarVacunacion';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, Button } from '../components/ui';
import vStyles from '../styles/vacunacionPages.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const AplicarVacuna = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('dni');
  const [paciente, setPaciente] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searching, setSearching] = useState(false);

  const [formData, setFormData] = useState({
    tipo_vacuna: '',
    fecha_aplicacion: new Date().toISOString().split('T')[0],
    hora_aplicacion: new Date().toTimeString().slice(0, 5),
    lote: '',
    lugar_aplicacion: '',
    observaciones: '',
    proxima_dosis_fecha: '',
  });

  const tiposVacunas = [
    'COVID-19', 'Gripe', 'Sarampión', 'Rubeola', 'Paperas', 'Varicela',
    'Hepatitis A', 'Hepatitis B', 'Tétanos', 'Difteria', 'Pertussis',
    'Neumococo', 'Meningococo', 'VPH', 'Rotavirus', 'Otra',
  ];

  const lugaresAplicacion = [
    'Brazo izquierdo', 'Brazo derecho', 'Muslo izquierdo', 'Muslo derecho',
    'Glúteo izquierdo', 'Glúteo derecho', 'Oral', 'Nasal',
  ];

  const buscarPaciente = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setError('Ingrese un DNI o nombre para buscar');
      return;
    }

    setSearching(true);
    setError('');
    setSuccess('');
    setPaciente(null);

    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (searchType === 'dni') params.append('dni', searchTerm);
      else params.append('nombre', searchTerm);

      const response = await fetch(`${API}/vacunacion/buscar-paciente?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setPaciente(await response.json());
        setSuccess('Paciente encontrado');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Paciente no encontrado');
      }
    } catch {
      setError('Error al buscar paciente');
    } finally {
      setSearching(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const aplicarVacuna = async (e) => {
    e.preventDefault();
    if (!paciente) {
      setError('Debe buscar y seleccionar un paciente primero');
      return;
    }
    if (!formData.tipo_vacuna) {
      setError('Debe seleccionar el tipo de vacuna');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/vacunacion/aplicar-vacuna`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          paciente_id: paciente.id,
          ...formData,
        }),
      });

      if (response.ok) {
        setSuccess('Vacuna aplicada correctamente');
        setFormData({
          tipo_vacuna: '',
          fecha_aplicacion: new Date().toISOString().split('T')[0],
          hora_aplicacion: new Date().toTimeString().slice(0, 5),
          lote: '',
          lugar_aplicacion: '',
          observaciones: '',
          proxima_dosis_fecha: '',
        });
        setPaciente(null);
        setSearchTerm('');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Error al aplicar la vacuna');
      }
    } catch {
      setError('Error al aplicar la vacuna');
    } finally {
      setLoading(false);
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

  return (
    <AppShell sidebar={<SidebarVacunacion />}>
      <div className={styles.container}>
        <PageHeader
          title="Aplicar Vacuna"
          subtitle="Busque al paciente y registre la aplicación de la vacuna"
        />

        {error && <p className={styles.errorMessage}>{error}</p>}
        {success && <p className={styles.successMessage}>{success}</p>}

        <Card title="1. Buscar paciente">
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
              <Button type="submit" disabled={searching}>
                {searching ? 'Buscando...' : 'Buscar'}
              </Button>
            </div>
          </form>

          {paciente && (
            <div className={vStyles.pacienteBox}>
              <h4>Paciente seleccionado</h4>
              <div className={vStyles.pacienteGrid}>
                <div><strong>Nombre:</strong> {paciente.nombre_completo}</div>
                <div><strong>DNI:</strong> {paciente.dni}</div>
                <div><strong>Edad:</strong> {calcularEdad(paciente.fecha_nacimiento)} años</div>
                <div><strong>Sexo:</strong> {paciente.sexo || 'N/A'}</div>
              </div>
            </div>
          )}
        </Card>

        {paciente && (
          <Card title="2. Datos de la vacuna">
            <form onSubmit={aplicarVacuna}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="tipo_vacuna">Tipo de vacuna *</label>
                  <select
                    id="tipo_vacuna"
                    name="tipo_vacuna"
                    value={formData.tipo_vacuna}
                    onChange={handleFormChange}
                    className={styles.filterSelect}
                    required
                  >
                    <option value="">Seleccione tipo de vacuna</option>
                    {tiposVacunas.map((tipo) => (
                      <option key={tipo} value={tipo}>{tipo}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="fecha_aplicacion">Fecha de aplicación *</label>
                  <input
                    id="fecha_aplicacion"
                    type="date"
                    name="fecha_aplicacion"
                    value={formData.fecha_aplicacion}
                    onChange={handleFormChange}
                    className={styles.filterInput}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="hora_aplicacion">Hora de aplicación</label>
                  <input
                    id="hora_aplicacion"
                    type="time"
                    name="hora_aplicacion"
                    value={formData.hora_aplicacion}
                    onChange={handleFormChange}
                    className={styles.filterInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="lote">Número de lote</label>
                  <input
                    id="lote"
                    type="text"
                    name="lote"
                    value={formData.lote}
                    onChange={handleFormChange}
                    placeholder="Ej: LOT123456"
                    className={styles.filterInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="lugar_aplicacion">Lugar de aplicación</label>
                  <select
                    id="lugar_aplicacion"
                    name="lugar_aplicacion"
                    value={formData.lugar_aplicacion}
                    onChange={handleFormChange}
                    className={styles.filterSelect}
                  >
                    <option value="">Seleccione lugar</option>
                    {lugaresAplicacion.map((lugar) => (
                      <option key={lugar} value={lugar}>{lugar}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="proxima_dosis_fecha">Próxima dosis (si aplica)</label>
                  <input
                    id="proxima_dosis_fecha"
                    type="date"
                    name="proxima_dosis_fecha"
                    value={formData.proxima_dosis_fecha}
                    onChange={handleFormChange}
                    className={styles.filterInput}
                  />
                </div>
              </div>

              <div className={styles.formGroup} style={{ marginTop: 'var(--space-4)' }}>
                <label htmlFor="observaciones">Observaciones</label>
                <textarea
                  id="observaciones"
                  name="observaciones"
                  value={formData.observaciones}
                  onChange={handleFormChange}
                  placeholder="Observaciones adicionales..."
                  className={styles.formTextarea}
                  rows={3}
                />
              </div>

              <div className={vStyles.formActionsRow}>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Aplicando...' : '💉 Aplicar vacuna'}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </AppShell>
  );
};

export default AplicarVacuna;
