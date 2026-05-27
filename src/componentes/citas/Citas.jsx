import "../module-common.css"
import "./Citas.css"

const citas = [
  { id: 1, paciente: "María López", medico: "Dr. Carlos García", servicio: "Consulta General", fecha: "2025-05-23", hora: "09:00", estado: "Completada" },
  { id: 2, paciente: "Juan Pérez", medico: "Dra. Laura Torres", servicio: "Pediatría", fecha: "2025-05-23", hora: "10:30", estado: "En Progreso" },
  { id: 3, paciente: "Ana Martínez", medico: "Dr. Carlos García", servicio: "Rayos X", fecha: "2025-05-23", hora: "11:45", estado: "Agendada" },
  { id: 4, paciente: "Carlos Ruiz", medico: "Dr. Roberto Hernández", servicio: "Odontología", fecha: "2025-05-23", hora: "12:00", estado: "Agendada" },
  { id: 5, paciente: "Sofía Ramírez", medico: "Dra. Laura Torres", servicio: "Consulta General", fecha: "2025-05-23", hora: "14:00", estado: "Cancelada" },
  { id: 6, paciente: "Luis Mendoza", medico: "Dr. Miguel Ángel Ruiz", servicio: "Rayos X", fecha: "2025-05-24", hora: "08:30", estado: "Agendada" },
]

export default function Citas() {
  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Citas</h1>
          <p>Agenda y gestión de citas de la clínica</p>
        </div>
        <button className="module-btn module-btn--primary">+ Nueva cita</button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Paciente</th>
              <th>Médico</th>
              <th>Servicio</th>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {citas.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.paciente}</td>
                <td>{c.medico}</td>
                <td>{c.servicio}</td>
                <td>{c.fecha}</td>
                <td>{c.hora}</td>
                <td>
                  <span className={`module-badge ${
                    c.estado === "Completada" ? "module-badge--active" :
                    c.estado === "En Progreso" ? "module-badge--pending" :
                    c.estado === "Cancelada" ? "module-badge--inactive" :
                    "module-badge--pending"
                  }`}>
                    {c.estado}
                  </span>
                </td>
                <td>
                  <div className="module-actions">
                    <button className="module-btn module-btn--sm module-btn--outline">Editar</button>
                    <button className="module-btn module-btn--sm module-btn--danger">Cancelar</button>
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
