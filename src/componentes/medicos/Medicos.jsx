import "../module-common.css"
import "./Medicos.css"

const medicos = [
  { id: 1, nombre: "Dr. Carlos García", cedula: "12345678", telefono: "555-0101", especialidad: "Medicina General", activo: true },
  { id: 2, nombre: "Dra. Laura Torres", cedula: "23456789", telefono: "555-0102", especialidad: "Pediatría", activo: true },
  { id: 3, nombre: "Dr. Roberto Hernández", cedula: "34567890", telefono: "555-0103", especialidad: "Odontología", activo: true },
  { id: 4, nombre: "Dra. Patricia Nuñez", cedula: "45678901", telefono: "555-0104", especialidad: "Medicina General", activo: false },
  { id: 5, nombre: "Dr. Miguel Ángel Ruiz", cedula: "56789012", telefono: "555-0105", especialidad: "Rayos X", activo: true },
]

export default function Medicos() {
  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Médicos</h1>
          <p>Empleados de salud registrados en la clínica</p>
        </div>
        <button className="module-btn module-btn--primary">+ Agregar médico</button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre completo</th>
              <th>Cédula profesional</th>
              <th>Teléfono</th>
              <th>Especialidad</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {medicos.map((m) => (
              <tr key={m.id}>
                <td>{m.id}</td>
                <td>{m.nombre}</td>
                <td>{m.cedula}</td>
                <td>{m.telefono}</td>
                <td>{m.especialidad}</td>
                <td>
                  <span className={`module-badge ${m.activo ? "module-badge--active" : "module-badge--inactive"}`}>
                    {m.activo ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td>
                  <div className="module-actions">
                    <button className="module-btn module-btn--sm module-btn--outline">Editar</button>
                    <button className="module-btn module-btn--sm module-btn--danger">Eliminar</button>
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
