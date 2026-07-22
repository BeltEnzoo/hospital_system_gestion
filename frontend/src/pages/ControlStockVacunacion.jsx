import React, { useState, useEffect } from 'react';
import SidebarVacunacion from '../components/SidebarVacunacion';
import Modal from '../components/Modal';
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState, Badge } from '../components/ui';
import modalStyles from '../styles/clinicalModal.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const MOTIVOS_SALIDA = [
  'Aplicación a paciente',
  'Vencimiento',
  'Pérdida / rotura',
  'Transferencia',
  'Otro',
];

const ControlStockVacunacion = () => {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalEntrada, setModalEntrada] = useState(false);
  const [modalSalida, setModalSalida] = useState(false);
  const [itemSeleccionado, setItemSeleccionado] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [entrada, setEntrada] = useState({
    tipo_vacuna: '',
    lote: '',
    cantidad: '',
    fecha_vencimiento: '',
    proveedor: '',
    precio_unitario: '',
    observaciones: '',
  });

  const [salida, setSalida] = useState({
    cantidad: '',
    motivo: '',
    paciente_id: '',
    observaciones: '',
  });

  const token = () => localStorage.getItem('token');

  const cargarStock = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/vacunacion/stock`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (res.ok) {
        setStock(await res.json());
      } else {
        setError('Error al cargar el stock de vacunas');
      }
    } catch {
      setError('Error de conexión al cargar stock');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarStock();
  }, []);

  const esStockBajo = (item) =>
    Number(item.stock_disponible) <= Number(item.stock_minimo);

  const registrarEntrada = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API}/vacunacion/stock/entrada`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({
          ...entrada,
          cantidad: Number(entrada.cantidad),
          precio_unitario: entrada.precio_unitario
            ? Number(entrada.precio_unitario)
            : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSuccess(data.message || 'Entrada registrada');
        setModalEntrada(false);
        setEntrada({
          tipo_vacuna: '',
          lote: '',
          cantidad: '',
          fecha_vencimiento: '',
          proveedor: '',
          precio_unitario: '',
          observaciones: '',
        });
        cargarStock();
      } else {
        setError(data.message || 'Error al registrar entrada');
      }
    } catch {
      setError('Error al registrar entrada');
    } finally {
      setSubmitting(false);
    }
  };

  const registrarSalida = async (e) => {
    e.preventDefault();
    if (!itemSeleccionado) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`${API}/vacunacion/stock/salida`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({
          vacuna_id: itemSeleccionado.id,
          cantidad: Number(salida.cantidad),
          motivo: salida.motivo,
          paciente_id: salida.paciente_id ? Number(salida.paciente_id) : null,
          observaciones: salida.observaciones || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSuccess(data.message || 'Salida registrada');
        setModalSalida(false);
        setItemSeleccionado(null);
        setSalida({ cantidad: '', motivo: '', paciente_id: '', observaciones: '' });
        cargarStock();
      } else {
        setError(data.message || 'Error al registrar salida');
      }
    } catch {
      setError('Error al registrar salida');
    } finally {
      setSubmitting(false);
    }
  };

  const abrirSalida = (item) => {
    setItemSeleccionado(item);
    setSalida({ cantidad: '1', motivo: 'Aplicación a paciente', paciente_id: '', observaciones: '' });
    setModalSalida(true);
  };

  const formatFecha = (f) => (f ? new Date(f).toLocaleDateString('es-AR') : '—');

  const stockBajoCount = stock.filter(esStockBajo).length;

  return (
    <AppShell sidebar={<SidebarVacunacion />}>
      <div className={styles.container}>
        <PageHeader
          title="Control de stock"
          subtitle="Inventario de vacunas — entradas y salidas"
          actions={
            <Button onClick={() => setModalEntrada(true)}>➕ Registrar entrada</Button>
          }
        />

        {error && <p className={styles.errorMessage}>{error}</p>}
        {success && <p className={styles.successMessage}>{success}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando stock..." />
        ) : stock.length === 0 ? (
          <EmptyState
            icon="📦"
            title="Sin stock registrado"
            message="Registre la primera entrada de vacunas para comenzar"
            actionLabel="Registrar entrada"
            onAction={() => setModalEntrada(true)}
          />
        ) : (
          <Card
            title={`Vacunas en stock (${stock.length})`}
            description={
              stockBajoCount > 0
                ? `${stockBajoCount} ítem(s) con stock bajo o en mínimo`
                : 'Todos los ítems por encima del mínimo'
            }
          >
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Lote</th>
                    <th>Disponible</th>
                    <th>Mínimo</th>
                    <th>Vencimiento</th>
                    <th>Proveedor</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {stock.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.tipo_vacuna}</strong></td>
                      <td>{item.lote || '—'}</td>
                      <td>{item.stock_disponible}</td>
                      <td>{item.stock_minimo}</td>
                      <td>{formatFecha(item.fecha_vencimiento)}</td>
                      <td>{item.proveedor || '—'}</td>
                      <td>
                        {esStockBajo(item) ? (
                          <Badge variant="warning">Stock bajo</Badge>
                        ) : (
                          <Badge variant="success">OK</Badge>
                        )}
                      </td>
                      <td>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => abrirSalida(item)}
                          disabled={Number(item.stock_disponible) <= 0}
                        >
                          Salida
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      <Modal isOpen={modalEntrada} onClose={() => setModalEntrada(false)} size="large">
        <div className={modalStyles.panel}>
          <div className={modalStyles.header}>
            <h2 className={modalStyles.title}>
              <span className={modalStyles.titleIcon}>📥</span>
              Entrada de stock
            </h2>
            <button
              type="button"
              className={modalStyles.closeBtn}
              onClick={() => setModalEntrada(false)}
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>
          <form onSubmit={registrarEntrada}>
            <div className={modalStyles.body}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="tipo_vacuna">Tipo de vacuna *</label>
                  <input
                    id="tipo_vacuna"
                    className={styles.filterInput}
                    value={entrada.tipo_vacuna}
                    onChange={(e) => setEntrada({ ...entrada, tipo_vacuna: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="lote">Lote *</label>
                  <input
                    id="lote"
                    className={styles.filterInput}
                    value={entrada.lote}
                    onChange={(e) => setEntrada({ ...entrada, lote: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="cantidad">Cantidad *</label>
                  <input
                    id="cantidad"
                    type="number"
                    min="1"
                    className={styles.filterInput}
                    value={entrada.cantidad}
                    onChange={(e) => setEntrada({ ...entrada, cantidad: e.target.value })}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="fecha_vencimiento">Vencimiento</label>
                  <input
                    id="fecha_vencimiento"
                    type="date"
                    className={styles.filterInput}
                    value={entrada.fecha_vencimiento}
                    onChange={(e) =>
                      setEntrada({ ...entrada, fecha_vencimiento: e.target.value })
                    }
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="proveedor">Proveedor</label>
                  <input
                    id="proveedor"
                    className={styles.filterInput}
                    value={entrada.proveedor}
                    onChange={(e) => setEntrada({ ...entrada, proveedor: e.target.value })}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="precio_unitario">Precio unitario</label>
                  <input
                    id="precio_unitario"
                    type="number"
                    step="0.01"
                    className={styles.filterInput}
                    value={entrada.precio_unitario}
                    onChange={(e) =>
                      setEntrada({ ...entrada, precio_unitario: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className={styles.formGroup} style={{ marginTop: 'var(--space-4)' }}>
                <label htmlFor="obs_entrada">Observaciones</label>
                <textarea
                  id="obs_entrada"
                  className={styles.formTextarea}
                  rows={2}
                  value={entrada.observaciones}
                  onChange={(e) =>
                    setEntrada({ ...entrada, observaciones: e.target.value })
                  }
                />
              </div>
            </div>
            <div className={modalStyles.footer}>
              <Button type="button" variant="secondary" onClick={() => setModalEntrada(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Guardando...' : 'Registrar entrada'}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal
        isOpen={modalSalida}
        onClose={() => {
          setModalSalida(false);
          setItemSeleccionado(null);
        }}
        size="large"
      >
        {itemSeleccionado && (
          <div className={modalStyles.panel}>
            <div className={modalStyles.header}>
              <h2 className={modalStyles.title}>
                <span className={modalStyles.titleIcon}>📤</span>
                Salida de stock
              </h2>
              <button
                type="button"
                className={modalStyles.closeBtn}
                onClick={() => setModalSalida(false)}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
            <form onSubmit={registrarSalida}>
              <div className={modalStyles.body}>
                <p className={styles.subtitle} style={{ marginTop: 0 }}>
                  {itemSeleccionado.tipo_vacuna} — Lote {itemSeleccionado.lote} (disponible:{' '}
                  {itemSeleccionado.stock_disponible})
                </p>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label htmlFor="cantidad_salida">Cantidad *</label>
                    <input
                      id="cantidad_salida"
                      type="number"
                      min="1"
                      max={itemSeleccionado.stock_disponible}
                      className={styles.filterInput}
                      value={salida.cantidad}
                      onChange={(e) => setSalida({ ...salida, cantidad: e.target.value })}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="motivo">Motivo *</label>
                    <select
                      id="motivo"
                      className={styles.filterSelect}
                      value={salida.motivo}
                      onChange={(e) => setSalida({ ...salida, motivo: e.target.value })}
                      required
                    >
                      {MOTIVOS_SALIDA.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="paciente_id">ID paciente (opcional)</label>
                    <input
                      id="paciente_id"
                      type="number"
                      className={styles.filterInput}
                      value={salida.paciente_id}
                      onChange={(e) => setSalida({ ...salida, paciente_id: e.target.value })}
                      placeholder="Si aplica a un paciente"
                    />
                  </div>
                </div>
                <div className={styles.formGroup} style={{ marginTop: 'var(--space-4)' }}>
                  <label htmlFor="obs_salida">Observaciones</label>
                  <textarea
                    id="obs_salida"
                    className={styles.formTextarea}
                    rows={2}
                    value={salida.observaciones}
                    onChange={(e) => setSalida({ ...salida, observaciones: e.target.value })}
                  />
                </div>
              </div>
              <div className={modalStyles.footer}>
                <Button type="button" variant="secondary" onClick={() => setModalSalida(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Guardando...' : 'Registrar salida'}
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </AppShell>
  );
};

export default ControlStockVacunacion;
