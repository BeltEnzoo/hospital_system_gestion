import React, { useState, useEffect, useRef } from 'react';
import SidebarMedico from '../components/SidebarMedico';
import { useNavigate } from 'react-router-dom';
import styles from './MedicoHistoriaClinica.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const MedicoHistoriaClinica = () => {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();
  const searchTimeoutRef = useRef(null);

  // Búsqueda en tiempo real con debounce
  useEffect(() => {
    if (search.trim().length >= 3) {
      setLoading(true);
      setError('');
      
      // Limpiar timeout anterior
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      
      // Nuevo timeout para debounce
      searchTimeoutRef.current = setTimeout(() => {
        performSearch();
      }, 500);
    } else {
      setResults([]);
      setShowResults(false);
      setLoading(false);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [search]);

  const performSearch = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/usuarios?search=${encodeURIComponent(search)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (res.ok) {
        setResults(data);
        setShowResults(true);
      } else {
        setError(data.error || 'Error al buscar pacientes');
        setResults([]);
      }
    } catch (err) {
      setError('Error de conexión');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim().length >= 3) {
      performSearch();
    }
  };

  const handlePatientClick = (patient) => {
    navigate(`/medico/historia-clinica/${patient.id}`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No especificada';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return 'Fecha inválida';
    }
  };

  return (
    <div className={styles.pageContainer}>
      <SidebarMedico />
      <main className={styles.mainContent}>
        <div className={styles.cardContainer}>
          <div className={styles.header}>
            <h1 className={styles.pageTitle}>
              <span className={styles.titleIcon}>📋</span>
              Historia Clínica
            </h1>
            <p className={styles.subtitle}>
              Busca pacientes para acceder a su historial médico completo
            </p>
          </div>

          <div className={styles.searchSection}>
            <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
              <div className={styles.searchInputContainer}>
                <span className={styles.searchIcon}>🔍</span>
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Buscar por nombre, apellido o DNI..."
                  className={styles.searchInput}
                  autoFocus
                />
                {loading && <div className={styles.loadingSpinner}></div>}
              </div>
              <button 
                type="submit" 
                className={styles.searchButton}
                disabled={loading || search.trim().length < 3}
              >
                {loading ? 'Buscando...' : 'Buscar'}
              </button>
            </form>

            {search.trim().length > 0 && search.trim().length < 3 && (
              <p className={styles.searchHint}>
                Ingresa al menos 3 caracteres para buscar
              </p>
            )}
          </div>

          {error && (
            <div className={styles.errorMessage}>
              <span className={styles.errorIcon}>⚠️</span>
              {error}
            </div>
          )}

          {showResults && (
            <div className={styles.resultsSection}>
              {results.length > 0 ? (
                <>
                  <div className={styles.resultsHeader}>
                    <h3>Resultados encontrados ({results.length})</h3>
                  </div>
                  <div className={styles.resultsGrid}>
                    {results.map(patient => (
                      <div 
                        key={patient.id} 
                        className={styles.patientCard}
                        onClick={() => handlePatientClick(patient)}
                      >
                        <div className={styles.patientAvatar}>
                          👤
                        </div>
                        <div className={styles.patientInfo}>
                          <h4 className={styles.patientName}>{patient.nombre_completo}</h4>
                          <div className={styles.patientDetails}>
                            <span className={styles.detailItem}>
                              <strong>DNI:</strong> {patient.dni}
                            </span>
                            <span className={styles.detailItem}>
                              <strong>Nacimiento:</strong> {formatDate(patient.fecha_nacimiento)}
                            </span>
                            <span className={styles.detailItem}>
                              <strong>Obra Social:</strong> {patient.obra_social || 'No especificada'}
                            </span>
                            <span className={styles.detailItem}>
                              <strong>Teléfono:</strong> {patient.telefono || 'No especificado'}
                            </span>
                          </div>
                        </div>
                        <div className={styles.cardArrow}>→</div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className={styles.noResults}>
                  <div className={styles.noResultsIcon}>🔍</div>
                  <h3>No se encontraron pacientes</h3>
                  <p>Intenta con otros términos de búsqueda</p>
                </div>
              )}
            </div>
          )}

          {!showResults && !loading && search.trim().length === 0 && (
            <div className={styles.initialState}>
              <div className={styles.initialStateIcon}>👨‍⚕️</div>
              <h3>Busca un paciente</h3>
              <p>Ingresa el nombre, apellido o DNI del paciente para comenzar</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default MedicoHistoriaClinica; 
