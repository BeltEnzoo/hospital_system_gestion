# SGH Design System

Sistema visual unificado para el Portal Interno del Hospital Eva Perón.

## Tokens (`styles/variables.css`)

- **Primario:** azul clínico `#1d4ed8`
- **Fondo:** `#f1f5f9` (app), `#ffffff` (cards)
- **Texto:** `#0f172a` / `#475569` / `#64748b`
- **Sidebar:** `#0f172a` (slate oscuro)
- **Espaciado:** escala 4px (`--space-1` … `--space-12`)

## Layout (`styles/appLayout.module.css`)

Clases estándar para páginas internas:

| Clase | Uso |
|--------|-----|
| `pageContainer` | Flex root (sidebar + main) |
| `mainContent` | Área principal con offset sidebar |
| `container` | Contenedor con max-width |
| `header` | Cabecera de página |
| `statsGrid` / `statCard` | KPIs |
| `card` / `section` | Bloques de contenido |
| `table` / `tableContainer` | Tablas de datos |
| `formGroup`, `filterInput` | Formularios y filtros |

## Componentes

### Layout
- `components/layout/Sidebar.jsx` — navegación unificada
- `components/layout/AppShell.jsx` — wrapper sidebar + main

### UI (`components/ui/`)
- `Button`, `Card`, `PageHeader`, `StatCard`, `Badge`, `EmptyState`, `LoadingSpinner`

## Uso recomendado

```jsx
import AppShell, { appLayout as styles } from '../components/layout/AppShell';
import SidebarLaboratorio from '../components/SidebarLaboratorio';
import { PageHeader, Card, StatCard } from '../components/ui';

<AppShell sidebar={<SidebarLaboratorio />}>
  <div className={styles.container}>
    <PageHeader title="Mi módulo" subtitle="Descripción" />
    <div className={styles.statsGrid}>
      <StatCard icon="📊" value={42} label="Total" />
    </div>
  </div>
</AppShell>
```

## Migración progresiva

Las páginas que aún usan CSS modules propios pueden migrar importando `appLayout.module.css` y reemplazando estilos inline por componentes UI.
