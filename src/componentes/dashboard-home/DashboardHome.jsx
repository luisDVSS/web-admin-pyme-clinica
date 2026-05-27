import "../module-common.css"
import "./DashboardHome.css"

const stats = [
  { label: "Citas hoy", value: 12 },
  { label: "Pacientes registrados", value: 347 },
  { label: "Médicos activos", value: 8 },
  { label: "Ingresos del mes", value: "$45,200" },
]

const citasRecientes = [
  { paciente: "María López", medico: "Dr. García", servicio: "Consulta General", hora: "09:00", estado: "Completada" },
  { paciente: "Juan Pérez", medico: "Dra. Torres", servicio: "Pediatría", hora: "10:30", estado: "En Progreso" },
  { paciente: "Ana Martínez", medico: "Dr. García", servicio: "Rayos X", hora: "11:45", estado: "Agendada" },
  { paciente: "Carlos Ruiz", medico: "Dr. Hernández", servicio: "Odontología", hora: "12:00", estado: "Agendada" },
  { paciente: "Sofía Ramírez", medico: "Dra. Torres", servicio: "Consulta General", hora: "14:00", estado: "Cancelada" },
]

export default function DashboardHome() {
  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Panel de Control</h1>
          <p>Resumen general de la clínica</p>
        </div>
      </div>

      <div className="module-stats">
        {stats.map((s) => (
          <div key={s.label} className="module-stat-card">
            <span className="module-stat-card__label">{s.label}</span>
            <span className="module-stat-card__value">{s.value}</span>
          </div>
        ))}
      </div>

      <div className="module-card">
        <div className="dash-home__card-header">
          <h2>Citas Recientes</h2>
        </div>
        <table className="module-table">
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Médico</th>
              <th>Servicio</th>
              <th>Hora</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {citasRecientes.map((c, i) => (
              <tr key={i}>
                <td>{c.paciente}</td>
                <td>{c.medico}</td>
                <td>{c.servicio}</td>
                <td>{c.hora}</td>
                <td>
                  <span className={`module-badge module-badge--${c.estado === "Completada" ? "active" : c.estado === "En Progreso" ? "pending" : c.estado === "Cancelada" ? "inactive" : "pending"}`}>
                    {c.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
