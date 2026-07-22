import React, { useState, useEffect, useRef } from 'react';
import SidebarMedicoGuardia from '../components/SidebarMedicoGuardia';
import { useNavigate } from 'react-router-dom';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState } from '../components/ui';
import mStyles from '../styles/medicoPages.module.css';
import searchStyles from '../pages/MedicoHistoriaClinica.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const MedicoGuardiaHistoriaClinica = () => {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    if (search.trim().length >= 3) {
      setLoading(true);
      setError('');
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => performSearch(), 500);
    } else {
      setResults([]);
      setShowResults(false);
      setLoading(false);
    }
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [search]);

  const performSearch = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/usuarios?search=${encodeURIComponent(search)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setResults(data);
        setShowResults(true);
      } else {
        setError(data.error || 'Error al buscar pacientes');
        setResults([]);
      }
    } catch {
      setError('Error de conexión');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim().length >= 3) performSearch();
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    try {
      return new Date(dateString).toLocaleDateString('es-AR');
    } catch {
      return dateString;
    }
  };

  return (
    <AppShell sidebar={<SidebarMedicoGuardia />}>
      <div className={layout.container}>
        <PageHeader
          title="Historia clínica"
          subtitle="Buscar pacientes para ver el historial médico completo"
        />

        <Card title="Buscar paciente">
          <form onSubmit={handleSearchSubmit} className={searchStyles.searchForm}>
            <div className={searchStyles.searchInputContainer}>
              <span className={searchStyles.searchIcon}>🔍</span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nombre, apellido o DNI (mín. 3 caracteres)"
                className={mStyles.searchInput}
                autoFocus
              />
              {loading && <div className={searchStyles.loadingSpinner} />}
            </div>
            <Button type="submit" variant="primary" disabled={loading || search.trim().length < 3}>
              {loading ? 'Buscando...' : 'Buscar'}
            </Button>
          </form>
          {search.trim().length > 0 && search.trim().length < 3 && (
            <p className={layout.subtitle}>Ingresá al menos 3 caracteres para buscar.</p>
          )}
        </Card>

        {error && <p className={layout.errorMessage}>{error}</p>}

        {showResults && !loading && (
          <Card
            title="Resultados"
            description={`${results.length} paciente(s) encontrado(s)`}
          >
            {results.length === 0 ? (
              <EmptyState
                icon="🔍"
                title="Sin resultados"
                message={`No hay pacientes que coincidan con «${search}».`}
              />
            ) : (
              <div className={searchStyles.resultsGrid}>
                {results.map((patient) => (
                  <div
                    key={patient.id}
                    role="button"
                    tabIndex={0}
                    className={searchStyles.patientCard}
                    onClick={() => navigate(`/medico-guardia/historia-clinica/${patient.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') navigate(`/medico-guardia/historia-clinica/${patient.id}`);
                    }}
                  >
                    <div className={searchStyles.patientAvatar}>👤</div>
                    <div className={searchStyles.patientInfo}>
                      <h4 className={searchStyles.patientName}>{patient.nombre_completo}</h4>
                      <div className={searchStyles.patientDetails}>
                        <span className={searchStyles.detailItem}>
                          <strong>DNI:</strong> {patient.dni}
                        </span>
                        <span className={searchStyles.detailItem}>
                          <strong>Nacimiento:</strong> {formatDate(patient.fecha_nacimiento)}
                        </span>
                        <span className={searchStyles.detailItem}>
                          <strong>Obra social:</strong> {patient.obra_social || '—'}
                        </span>
                      </div>
                    </div>
                    <div className={searchStyles.cardArrow}>→</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {!showResults && !loading && search.trim().length === 0 && (
          <EmptyState
            icon="🩺"
            title="Buscar un paciente"
            message="Ingresá nombre, apellido o DNI para acceder a la historia clínica."
          />
        )}
      </div>
    </AppShell>
  );
};

export default MedicoGuardiaHistoriaClinica;
