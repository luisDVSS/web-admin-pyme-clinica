import "../module-common.css"
import "./Especialidades.css"

const especialidades = [
  { id: 1, nombre: "Medicina General", descripcion: "Atención primaria y consultas generales" },
  { id: 2, nombre: "Pediatría", descripcion: "Atención médica para niños y adolescentes" },
  { id: 3, nombre: "Odontología", descripcion: "Salud dental y bucal" },
  { id: 4, nombre: "Rayos X", descripcion: "Diagnóstico por imagen" },
  { id: 5, nombre: "Análisis Clínicos", descripcion: "Estudios de laboratorio" },
]

export default function Especialidades() {
  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Especialidades</h1>
          <p>Catálogo de especialidades médicas</p>
        </div>
        <button className="module-btn module-btn--primary">+ Nueva especialidad</button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {especialidades.map((e) => (
              <tr key={e.id}>
                <td>{e.id}</td>
                <td>{e.nombre}</td>
                <td>{e.descripcion}</td>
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
