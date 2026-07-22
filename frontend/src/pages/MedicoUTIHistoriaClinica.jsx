import React, { useState, useEffect, useRef } from 'react';
import SidebarMedicoUTI from '../components/SidebarMedicoUTI';
import { useNavigate } from 'react-router-dom';
import AppShell, { appLayout as layout } from '../components/layout/AppShell';
import { PageHeader, Card, Button, LoadingSpinner, EmptyState } from '../components/ui';
import mStyles from '../styles/medicoPages.module.css';
import searchStyles from './MedicoHistoriaClinica.module.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const MedicoUTIHistoriaClinica = () => {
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

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim().length >= 3) performSearch();
  };

  const clearSearch = () => {
    setSearch('');
    setResults([]);
    setShowResults(false);
    setError('');
  };

  return (
    <AppShell sidebar={<SidebarMedicoUTI />}>
      <div className={layout.container}>
        <PageHeader
          title="Historia clínica"
          subtitle="Buscar pacientes para acceder al historial médico completo"
        />

        <Card title="Buscar paciente">
          <form onSubmit={handleSearch} className={searchStyles.searchForm}>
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
              {search && (
                <button type="button" onClick={clearSearch} className={searchStyles.clearButton}>
                  ✕
                </button>
              )}
            </div>
            <Button type="submit" disabled={search.trim().length < 3}>
              Buscar
            </Button>
          </form>

          {error && <p className={layout.errorMessage}>{error}</p>}
          {loading && <LoadingSpinner message="Buscando pacientes..." />}

          {showResults && !loading && (
            <>
              {results.length > 0 ? (
                <div className={searchStyles.patientsGrid}>
                  {results.map((patient) => (
                    <div
                      key={patient.id}
                      role="button"
                      tabIndex={0}
                      className={searchStyles.patientCard}
                      onClick={() => navigate(`/medico-terapia/historia-clinica/${patient.id}`)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') navigate(`/medico-terapia/historia-clinica/${patient.id}`);
                      }}
                    >
                      <div className={searchStyles.patientHeader}>
                        <h3>{patient.nombre_completo}</h3>
                        <span className={searchStyles.patientDni}>DNI: {patient.dni}</span>
                      </div>
                      <div className={searchStyles.cardArrow}>→</div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon="🔍"
                  title="Sin resultados"
                  description={`No hay pacientes que coincidan con "${search}"`}
                />
              )}
            </>
          )}

          {!showResults && !loading && search.length === 0 && (
            <EmptyState
              icon="🩺"
              title="Buscar un paciente"
              description="Ingresá nombre, apellido o DNI para comenzar"
            />
          )}
        </Card>
      </div>
    </AppShell>
  );
};

export default MedicoUTIHistoriaClinica;
