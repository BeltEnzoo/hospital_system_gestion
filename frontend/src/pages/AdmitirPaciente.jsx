import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarInternacion from '../components/SidebarInternacion';
import Select from 'react-select';
import styles from './AdmitirPaciente.module.css';

const API = import.meta.env.VITE_API_URL || `${import.meta.env.VITE_API_URL}`;

const AdmitirPaciente = () => {
    const navigate = useNavigate();
    const [pacientes, setPacientes] = useState([]);
    const [medicos, setMedicos] = useState([]);
    const [selectedPaciente, setSelectedPaciente] = useState(null);
    const [selectedMedico, setSelectedMedico] = useState(null);
    const [formData, setFormData] = useState({
        habitacion: '',
        cama: '',
        motivo_ingreso: '',
        diagnostico_ingreso: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                // Cargar pacientes
                const resPacientes = await fetch(`${API}/usuarios?rol=paciente`, { headers: { 'Authorization': `Bearer ${token}` } });
                const dataPacientes = await resPacientes.json();
                if (resPacientes.ok) {
                    setPacientes(dataPacientes.map(p => ({ value: p.id, label: `${p.nombre_completo} (DNI: ${p.dni})` })));
                }
                
                // Cargar médicos
                const resMedicos = await fetch(`${API}/usuarios-internos?rol=medico`, { headers: { 'Authorization': `Bearer ${token}` } });
                const dataMedicos = await resMedicos.json();
                if (resMedicos.ok) {
                    setMedicos(dataMedicos.map(m => ({ value: m.id, label: m.nombre_completo })));
                }

            } catch (err) {
                setError('Error al cargar datos necesarios.');
                console.error(err);
            }
        };
        fetchData();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPaciente || !formData.motivo_ingreso) {
            setError('Debe seleccionar un paciente y completar el motivo de ingreso.');
            return;
        }
        setError('');
        setLoading(true);

        const admissionData = {
            ...formData,
            paciente_id: selectedPaciente.value,
            medico_responsable_id: selectedMedico ? selectedMedico.value : null,
        };

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API}/internaciones`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(admissionData),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Error al crear la internación');
            }

            // Éxito
            navigate('/internacion/dashboard');

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <SidebarInternacion />
            <main className={styles.mainContent}>
                <div className={styles.header}>
                    <h1>Admitir Nuevo Paciente</h1>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    {error && <p className={styles.errorMsg}>{error}</p>}

                    <div className={styles.formGroup}>
                        <label>Buscar Paciente</label>
                        <Select
                            options={pacientes}
                            onChange={setSelectedPaciente}
                            value={selectedPaciente}
                            placeholder="Escriba para buscar por nombre o DNI..."
                            isClearable
                            noOptionsMessage={() => 'No se encontraron pacientes'}
                        />
                    </div>

                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label htmlFor="habitacion">Habitación</label>
                            <input type="text" id="habitacion" name="habitacion" value={formData.habitacion} onChange={handleChange} />
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="cama">Cama</label>
                            <input type="text" id="cama" name="cama" value={formData.cama} onChange={handleChange} />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="motivo_ingreso">Motivo de Ingreso (*)</label>
                        <textarea id="motivo_ingreso" name="motivo_ingreso" value={formData.motivo_ingreso} onChange={handleChange} required rows="4"></textarea>
                    </div>
                    
                    <div className={styles.formGroup}>
                        <label htmlFor="diagnostico_ingreso">Diagnóstico de Ingreso</label>
                        <textarea id="diagnostico_ingreso" name="diagnostico_ingreso" value={formData.diagnostico_ingreso} onChange={handleChange} rows="3"></textarea>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Médico Responsable</label>
                        <Select
                            options={medicos}
                            onChange={setSelectedMedico}
                            value={selectedMedico}
                            placeholder="Seleccionar médico a cargo..."
                            isClearable
                        />
                    </div>
                    
                    <div className={styles.formActions}>
                        <button type="button" onClick={() => navigate('/internacion/dashboard')} className={styles.cancelBtn}>Cancelar</button>
                        <button type="submit" disabled={loading} className={styles.submitBtn}>
                            {loading ? 'Admitiendo...' : 'Admitir Paciente'}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
};

export default AdmitirPaciente; 
