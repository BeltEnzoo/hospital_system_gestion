import React from 'react';
import { Card, Button } from '../ui';
import { appLayout as layout } from '../layout/AppShell';

/**
 * Filtros de rango de fechas — módulo Estadística
 */
const DateRangeFilters = ({ filtros, onChange, onClear, children }) => (
  <Card title="Filtros">
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 'var(--space-4)',
        alignItems: 'end',
      }}
    >
      <div className={layout.formGroup} style={{ marginBottom: 0 }}>
        <label htmlFor="fecha_desde">Fecha desde</label>
        <input
          id="fecha_desde"
          type="date"
          name="fecha_desde"
          value={filtros.fecha_desde || ''}
          onChange={onChange}
          className={layout.filterInput}
        />
      </div>
      <div className={layout.formGroup} style={{ marginBottom: 0 }}>
        <label htmlFor="fecha_hasta">Fecha hasta</label>
        <input
          id="fecha_hasta"
          type="date"
          name="fecha_hasta"
          value={filtros.fecha_hasta || ''}
          onChange={onChange}
          className={layout.filterInput}
        />
      </div>
      {children}
      {onClear && (
        <div>
          <Button type="button" variant="secondary" onClick={onClear}>
            Limpiar filtros
          </Button>
        </div>
      )}
    </div>
  </Card>
);

export default DateRangeFilters;
