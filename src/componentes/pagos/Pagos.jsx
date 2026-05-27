import "../module-common.css"
import "./Pagos.css"

const pagos = [
  { id: 1, cita: 1, paciente: "María López", monto: 500, metodo: "Efectivo", fecha: "2025-05-23" },
  { id: 2, cita: 2, paciente: "Juan Pérez", monto: 600, metodo: "Tarjeta", fecha: "2025-05-23" },
  { id: 3, cita: 3, paciente: "Ana Martínez", monto: 350, metodo: "Transferencia", fecha: "2025-05-23" },
  { id: 4, cita: 4, paciente: "Carlos Ruiz", monto: 800, metodo: "Efectivo", fecha: "2025-05-22" },
  { id: 5, cita: 5, paciente: "Sofía Ramírez", monto: 500, metodo: "Tarjeta", fecha: "2025-05-22" },
]

export default function Pagos() {
  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Pagos</h1>
          <p>Registro de pagos y facturación</p>
        </div>
        <button className="module-btn module-btn--primary">+ Registrar pago</button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cita</th>
              <th>Paciente</th>
              <th>Monto total</th>
              <th>Método de pago</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pagos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>#{p.cita}</td>
                <td>{p.paciente}</td>
                <td>${p.monto.toLocaleString()}</td>
                <td>{p.metodo}</td>
                <td>{p.fecha}</td>
                <td>
                  <div className="module-actions">
                    <button className="module-btn module-btn--sm module-btn--outline">Ver</button>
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
