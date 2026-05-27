import "../module-common.css"
import "./Pacientes.css"

const pacientes = [
  { id: 1, nombre: "María", apellidos: "López Hernández", telefono: "555-1001", email: "maria@email.com", curp: "LOHM850101", registrado: "2025-01-15" },
  { id: 2, nombre: "Juan", apellidos: "Pérez García", telefono: "555-1002", email: "juan@email.com", curp: "PEGJ900505", registrado: "2025-02-20" },
  { id: 3, nombre: "Ana", apellidos: "Martínez Torres", telefono: "555-1003", email: "ana@email.com", curp: "MATA880310", registrado: "2025-03-10" },
  { id: 4, nombre: "Carlos", apellidos: "Ruiz López", telefono: "555-1004", email: "carlos@email.com", curp: "RULC920725", registrado: "2025-04-05" },
  { id: 5, nombre: "Sofía", apellidos: "Ramírez Díaz", telefono: "555-1005", email: "sofia@email.com", curp: "RADS950612", registrado: "2025-04-18" },
]

export default function Pacientes() {
  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Pacientes</h1>
          <p>Registro de pacientes de la clínica</p>
        </div>
        <button className="module-btn module-btn--primary">+ Nuevo paciente</button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Apellidos</th>
              <th>Teléfono</th>
              <th>Email</th>
              <th>CURP / RFC</th>
              <th>Registro</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.apellidos}</td>
                <td>{p.telefono}</td>
                <td>{p.email}</td>
                <td>{p.curp}</td>
                <td>{p.registrado}</td>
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
