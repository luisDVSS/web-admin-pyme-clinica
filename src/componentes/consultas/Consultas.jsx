import "../module-common.css"
import "./Consultas.css"

const consultas = [
  { id: 1, fecha: "2025-05-23", paciente: "María López", medico: "Dr. Carlos García", sintomas: "Dolor de cabeza y fiebre", diagnostico: "Infección respiratoria", tratamiento: "Reposo y antibiótico" },
  { id: 2, fecha: "2025-05-22", paciente: "Juan Pérez", medico: "Dra. Laura Torres", sintomas: "Dolor de oído", diagnostico: "Otitis media", tratamiento: "Gotas óticas y analgésico" },
  { id: 3, fecha: "2025-05-21", paciente: "Luis Mendoza", medico: "Dr. Miguel Ángel Ruiz", sintomas: "Dolor lumbar", diagnostico: "Lumbalgia mecánica", tratamiento: "Antiinflamatorio y fisioterapia" },
]

export default function Consultas() {
  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Historial Médico</h1>
          <p>Registro de consultas y diagnósticos</p>
        </div>
        <button className="module-btn module-btn--primary">+ Nueva consulta</button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Fecha</th>
              <th>Paciente</th>
              <th>Médico</th>
              <th>Síntomas</th>
              <th>Diagnóstico</th>
              <th>Tratamiento</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {consultas.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.fecha}</td>
                <td>{c.paciente}</td>
                <td>{c.medico}</td>
                <td>{c.sintomas}</td>
                <td>{c.diagnostico}</td>
                <td>{c.tratamiento}</td>
                <td>
                  <div className="module-actions">
                    <button className="module-btn module-btn--sm module-btn--outline">Ver</button>
                    <button className="module-btn module-btn--sm module-btn--warning">Receta</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
