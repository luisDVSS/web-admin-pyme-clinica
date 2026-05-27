import "../module-common.css"
import "./Personal.css"

const usuarios = [
  { id: 1, nombre: "admin", rol: "Admin", estado: "Activo" },
  { id: 2, nombre: "recepcion1", rol: "Recepcionista", estado: "Activo" },
  { id: 3, nombre: "recepcion2", rol: "Recepcionista", estado: "Inactivo" },
  { id: 4, nombre: "dr.garcia", rol: "Medico", estado: "Activo" },
  { id: 5, nombre: "dra.torres", rol: "Medico", estado: "Activo" },
]

export default function Personal() {
  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Personal & Accesos</h1>
          <p>Usuarios del sistema con sus roles y permisos</p>
        </div>
        <button className="module-btn module-btn--primary">+ Nuevo usuario</button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nombre}</td>
                <td>
                  <span className={`module-badge ${u.rol === "Admin" ? "module-badge--active" : u.rol === "Medico" ? "module-badge--pending" : ""}`}>
                    {u.rol}
                  </span>
                </td>
                <td>
                  <span className={`module-badge ${u.estado === "Activo" ? "module-badge--active" : "module-badge--inactive"}`}>
                    {u.estado}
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
