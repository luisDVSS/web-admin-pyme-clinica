import { useState, useEffect } from "react"
import "../module-common.css"
import "./DashboardHome.css"

const API_DASH = "https://tworkplate-api.onrender.com/api/dashboard"
const API_CITAS = "https://tworkplate-api.onrender.com/api/citas"

export default function DashboardHome() {
  const [stats, setStats] = useState(null)
  const [recentes, setRecientes] = useState([])
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem("token")

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, citRes] = await Promise.all([
          fetch(API_DASH, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_CITAS}?limite=5`, { headers: { Authorization: `Bearer ${token}` } }),
        ])
        const dashData = await dashRes.json()
        const citData = await citRes.json()
        if (dashData.success) setStats(dashData.data)
        if (citData.success) setRecientes(citData.data)
      } catch {
        // ignore
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const statCards = stats
    ? [
        { label: "Citas hoy", value: stats.citas_hoy ?? "—" },
        { label: "Médicos activos", value: stats.medicos_activos ?? "—" },
        { label: "Ingresos del mes", value: `$${(stats.ingresos_mes ?? 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}` },
      ]
    : []

  const formatFecha = (fh) => {
    if (!fh) return "—"
    const d = new Date(fh)
    if (isNaN(d.getTime())) return fh
    return d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false })
  }

  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Panel de Control</h1>
          <p>Resumen general de la clínica</p>
        </div>
      </div>

      {loading ? (
        <div className="module-stats">
          {[1, 2, 3].map((i) => (
            <div key={i} className="module-stat-card" style={{ opacity: 0.5 }}>
              <span className="module-stat-card__label">
                <span className="loading-text">
                  <span className="spinner spinner--sm" />
                  Cargando...
                </span>
              </span>
              <span className="module-stat-card__value">—</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="module-stats">
          {statCards.map((s) => (
            <div key={s.label} className="module-stat-card">
              <span className="module-stat-card__label">{s.label}</span>
              <span className="module-stat-card__value">{s.value}</span>
            </div>
          ))}
        </div>
      )}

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
            {recentes.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "#6b7a92" }}>
                  No hay citas recientes
                </td>
              </tr>
            ) : (
              recentes.map((c) => (
                <tr key={c.id_cita}>
                  <td>{c.paciente}</td>
                  <td>{c.medico}</td>
                  <td>{c.servicio}</td>
                  <td>{formatFecha(c.fecha_hora)}</td>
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
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
