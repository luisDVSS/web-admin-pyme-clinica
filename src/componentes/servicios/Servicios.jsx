import "../module-common.css"
import "./Servicios.css"

const servicios = [
  { id: 1, nombre: "Consulta General", descripcion: "Atención médica general", costo: 500, duracion: 30 },
  { id: 2, nombre: "Consulta Pediatría", descripcion: "Atención pediátrica especializada", costo: 600, duracion: 40 },
  { id: 3, nombre: "Limpieza Dental", descripcion: "Limpieza bucal profesional", costo: 800, duracion: 45 },
  { id: 4, nombre: "Rayos X - Torax", descripcion: "Placa de tórax anteroposterior", costo: 350, duracion: 15 },
  { id: 5, nombre: "Análisis de Sangre", descripcion: "Biometría hemática completa", costo: 250, duracion: 10 },
]

export default function Servicios() {
  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Servicios</h1>
          <p>Catálogo de servicios ofrecidos por la clínica</p>
        </div>
        <button className="module-btn module-btn--primary">+ Nuevo servicio</button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Servicio</th>
              <th>Descripción</th>
              <th>Costo</th>
              <th>Duración (min)</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {servicios.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.nombre}</td>
                <td>{s.descripcion}</td>
                <td>${s.costo.toLocaleString()}</td>
                <td>{s.duracion}</td>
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
