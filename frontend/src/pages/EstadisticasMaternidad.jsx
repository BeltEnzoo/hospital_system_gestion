import React, { useState, useEffect } from 'react';
import SidebarEstadistica from '../components/SidebarEstadistica';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, StatCard, LoadingSpinner } from '../components/ui';
import DateRangeFilters from '../components/estadistica/DateRangeFilters';

const EstadisticasMaternidad = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    fecha_desde: '',
    fecha_hasta: '',
  });

  const [datosPartos, setDatosPartos] = useState({
    total: 0,
    vaginal: 0,
    cesarea: 0,
    instrumentado: 0,
    recienNacidos: 0,
  });

  const [datosInternacionesPedia, setDatosInternacionesPedia] = useState({
    total: 0,
    activas: 0,
    altas: 0,
  });

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros]);

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');

      // Construir querystring de fechas
      const params = [];
      if (filtros.fecha_desde) params.push(`fecha_desde=${filtros.fecha_desde}`);
      if (filtros.fecha_hasta) params.push(`fecha_hasta=${filtros.fecha_hasta}`);
      const qs = params.length ? `?${params.join('&')}` : '';

      // Partos (usamos endpoint general con filtros)
      const urlPartos = `/api/maternidad/partos${qs}`;
      const partosResp = await fetch(urlPartos, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Internaciones pediátricas en maternidad
      const internacionesResp = await fetch(`/api/maternidad/internaciones-pediatricas${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let total = 0;
      let vaginal = 0;
      let cesarea = 0;
      let instrumentado = 0;
      let recienNacidos = 0;

      if (partosResp.ok) {
        const data = await partosResp.json();
        const partos = data.data || data || [];
        total = partos.length;
        partos.forEach((p) => {
          const tipo = (p.tipo_parto || '').toLowerCase();
          if (tipo === 'vaginal') vaginal++;
          else if (tipo === 'cesarea' || tipo === 'cesárea') cesarea++;
          else if (tipo === 'instrumentado') instrumentado++;
          if (p.total_recien_nacidos) {
            recienNacidos += Number(p.total_recien_nacidos) || 0;
          }
        });
      } else {
        const errorText = await partosResp.text();
        console.error('Error al obtener partos:', partosResp.status, partosResp.statusText);
        console.error('Respuesta del error:', errorText);
        setError(`Error al cargar partos: ${partosResp.status} ${partosResp.statusText}`);
      }

      let totalInt = 0;
      let activas = 0;
      let altas = 0;

      if (internacionesResp.ok) {
        const data = await internacionesResp.json();
        const ints = data.data || [];
        totalInt = ints.length;
        ints.forEach((i) => {
          const estado = (i.estado || '').toLowerCase();
          if (estado === 'activa') activas++;
          if (estado === 'alta') altas++;
        });
      }

      setDatosPartos({
        total,
        vaginal,
        cesarea,
        instrumentado,
        recienNacidos,
      });

      setDatosInternacionesPedia({
        total: totalInt,
        activas,
        altas,
      });
    } catch (err) {
      console.error('Error al cargar estadísticas de maternidad:', err);
      setError('Error al cargar estadísticas de maternidad');
    } finally {
      setLoading(false);
    }
  };

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros((prev) => ({ ...prev, [name]: value }));
  };

  const limpiarFiltros = () => {
    setFiltros({
      fecha_desde: '',
      fecha_hasta: '',
    });
    // Los datos se recargarán automáticamente por el useEffect
  };

  const tasaCesareas =
    datosPartos.total > 0 ? ((datosPartos.cesarea / datosPartos.total) * 100).toFixed(1) : '0.0';

  return (
    <AppShell sidebar={<SidebarEstadistica />}>
      <div className={layout.container}>
        <PageHeader
          title="Estadísticas de Maternidad"
          subtitle="Análisis de partos, recién nacidos e internaciones pediátricas en el sector de maternidad."
        />

        <DateRangeFilters
          filtros={filtros}
          onChange={handleFiltroChange}
          onClear={limpiarFiltros}
        />

        {error && <p className={layout.errorMessage}>{error}</p>}

        {loading ? (
          <LoadingSpinner message="Cargando estadísticas de maternidad..." />
        ) : (
          <>
            <div className={layout.statsGrid}>
              <StatCard icon="👶" value={datosPartos.total} label="Partos en el período" />
              <StatCard icon="🤱" value={datosPartos.vaginal} label="Partos Vaginales" />
              <StatCard icon="✂️" value={datosPartos.cesarea} label="Cesáreas" />
              <StatCard icon="📈" value={`${tasaCesareas}%`} label="Tasa de Cesáreas" />
              <StatCard icon="🍼" value={datosPartos.recienNacidos} label="Recién Nacidos (totales)" />
            </div>

            <Card title="Internaciones Pediátricas en Maternidad">
              <div className={layout.statsGrid}>
                <StatCard
                  icon="🏥"
                  value={datosInternacionesPedia.total}
                  label="Internaciones en el período"
                />
                <StatCard
                  icon="🩺"
                  value={datosInternacionesPedia.activas}
                  label="Internaciones Activas"
                />
                <StatCard
                  icon="✅"
                  value={datosInternacionesPedia.altas}
                  label="Internaciones con Alta"
                />
              </div>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default EstadisticasMaternidad;
