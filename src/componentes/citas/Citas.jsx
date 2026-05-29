import { useState, useEffect, useMemo, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import "../module-common.css"
import "./Citas.css"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import Toast from "../toast/Toast"

const API = "https://tworkplate-api.onrender.com/api/citas"
const API_PAC = "https://tworkplate-api.onrender.com/api/pacientes"
const API_MED = "https://tworkplate-api.onrender.com/api/medicos"
const API_SRV = "https://tworkplate-api.onrender.com/api/servicios"

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]

const SLOTS = []
for (let h = 8; h <= 17; h++) {
  SLOTS.push(`${String(h).padStart(2, "0")}:00`)
  SLOTS.push(`${String(h).padStart(2, "0")}:30`)
}

const initialForm = {
  id_paciente: "",
  id_medico: "",
  id_servicio: "",
  fecha_hora: "",
  motivo_visita: "",
  estado: "Agendada",
}

const today = () => new Date().toISOString().slice(0, 10)

export default function Citas() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalMode, setModalMode] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [confirmEstado, setConfirmEstado] = useState(null)
  const [nuevoEstado, setNuevoEstado] = useState("")
  const [toast, setToast] = useState({ message: "", type: "success" })
  // filter state
  const [filtroFecha, setFiltroFecha] = useState(today)
  const [filtroEstado, setFiltroEstado] = useState("")
  const [filtroMedico, setFiltroMedico] = useState("")
  // aux data
  const [pacientes, setPacientes] = useState([])
  const [medicos, setMedicos] = useState([])
  const [servicios, setServicios] = useState([])

  const token = localStorage.getItem("token")

  const buildUrl = () => {
    const params = new URLSearchParams()
    params.set("fecha", filtroFecha)
    if (filtroEstado) params.set("estado", filtroEstado)
    if (filtroMedico) params.set("id_medico", filtroMedico)
    return `${API}?${params.toString()}`
  }

  const fetchItems = async () => {
    setLoading(true)
    try {
      const res = await fetch(buildUrl(), {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setItems(data.data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  const fetchAux = async () => {
    try {
      const [pacRes, medRes, srvRes] = await Promise.all([
        fetch(API_PAC, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(API_MED, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(API_SRV, { headers: { Authorization: `Bearer ${token}` } }),
      ])
      const pacData = await pacRes.json()
      const medData = await medRes.json()
      const srvData = await srvRes.json()
      if (pacData.success) setPacientes(pacData.data)
      if (medData.success) setMedicos(medData.data)
      if (srvData.success) setServicios(srvData.data)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetchItems()
    fetchAux()
  }, [])

  const medicoMap = useMemo(() => {
    const m = {}
    medicos.forEach((doc) => { m[doc.id_medico] = doc.nombre_completo })
    return m
  }, [medicos])

  const pacienteMap = useMemo(() => {
    const m = {}
    pacientes.forEach((p) => { m[p.id_paciente] = `${p.nombre} ${p.apellidos}` })
    return m
  }, [pacientes])

  const servicioMap = useMemo(() => {
    const m = {}
    servicios.forEach((s) => { m[s.id_servicio] = s.nombre_servicio })
    return m
  }, [servicios])

  const groupedByMedico = useMemo(() => {
    const groups = {}
    items.forEach((c) => {
      const mid = c.id_medico
      if (!groups[mid]) groups[mid] = []
      groups[mid].push(c)
    })
    return Object.entries(groups).sort((a, b) => Number(a[0]) - Number(b[0]))
  }, [items])

  // calendar state
  const todayDate = useMemo(() => { const d = new Date(); d.setHours(0,0,0,0); return d }, [])
  const [calMonth, setCalMonth] = useState(todayDate.getMonth())
  const [calYear, setCalYear] = useState(todayDate.getFullYear())
  const [calDate, setCalDate] = useState(null)
  const [calSlot, setCalSlot] = useState(null)

  const calendarDays = useMemo(() => {
    const first = new Date(calYear, calMonth, 1)
    const last = new Date(calYear, calMonth + 1, 0)
    const startPad = first.getDay()
    const days = []
    for (let i = 0; i < startPad; i++) days.push(null)
    for (let d = 1; d <= last.getDate(); d++) days.push(new Date(calYear, calMonth, d))
    return days
  }, [calMonth, calYear])

  const prevMonth = useCallback(() => {
    if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1) }
    else setCalMonth(m => m - 1)
    setCalDate(null); setCalSlot(null)
  }, [calMonth])

  const nextMonth = useCallback(() => {
    if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1) }
    else setCalMonth(m => m + 1)
    setCalDate(null); setCalSlot(null)
  }, [calMonth])

  const isPastDay = (date) => {
    const d = new Date(date); d.setHours(0, 0, 0, 0)
    return d < todayDate
  }

  const handleSelectDate = (date) => {
    if (isPastDay(date)) return
    setCalDate(date)
    setCalSlot(null)
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const openCreateModal = () => {
    setForm(initialForm)
    setEditingId(null)
    setError("")
    setModalMode("create")
    setCalMonth(todayDate.getMonth())
    setCalYear(todayDate.getFullYear())
    setCalDate(null)
    setCalSlot(null)
  }

  const openEditModal = async (id) => {
    setError("")
    setSaving(true)
    setModalMode("edit")
    try {
      const res = await fetch(`${API}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al obtener cita")
      const c = data.data
      setForm({
        id_paciente: c.id_paciente || "",
        id_medico: c.id_medico || "",
        id_servicio: c.id_servicio || "",
        fecha_hora: c.fecha_hora ? c.fecha_hora.slice(0, 16) : "",
        motivo_visita: c.motivo_visita || "",
        estado: c.estado || "Agendada",
      })
      setEditingId(id)
    } catch (err) {
      setError(err.message)
      setModalMode(null)
    } finally {
      setSaving(false)
    }
  }

  const closeModal = () => {
    setModalMode(null)
    setEditingId(null)
    setForm(initialForm)
    setError("")
    setCalDate(null)
    setCalSlot(null)
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!calDate || !calSlot) {
      setError("Selecciona una fecha y horario disponible")
      return
    }
    setError("")
    setSaving(true)
    const fecha = `${calDate.getFullYear()}-${String(calDate.getMonth() + 1).padStart(2, "0")}-${String(calDate.getDate()).padStart(2, "0")}T${calSlot}:00`
    try {
      const body = {
        id_paciente: Number(form.id_paciente),
        id_medico: Number(form.id_medico),
        id_servicio: Number(form.id_servicio),
        fecha_hora: fecha,
        motivo_visita: form.motivo_visita,
        estado: form.estado,
      }
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || `Error ${res.status} al crear cita`)
      closeModal()
      setToast({ message: "Cita creada exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      const res = await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fecha_hora: form.fecha_hora ? form.fecha_hora + ":00" : form.fecha_hora,
          motivo_visita: form.motivo_visita,
          id_servicio: Number(form.id_servicio),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al actualizar cita")
      closeModal()
      setToast({ message: "Cita actualizada exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (id) => {
    setConfirmDelete(id)
  }

  const executeDelete = async () => {
    const id = confirmDelete
    setConfirmDelete(null)
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al cancelar cita")
      setToast({ message: "Cita cancelada exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setToast({ message: err.message, type: "error" })
    }
  }

  const promptEstado = (id, current) => {
    const next =
      current === "Agendada" ? "En Progreso" :
      current === "En Progreso" ? "Completada" :
      null
    if (!next) {
      setToast({ message: "No se puede cambiar el estado de esta cita", type: "error" })
      return
    }
    setNuevoEstado(next)
    setConfirmEstado(id)
  }

  const executeEstado = async () => {
    const id = confirmEstado
    setConfirmEstado(null)
    try {
      const res = await fetch(`${API}/${id}/estado`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estado: nuevoEstado }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al cambiar estado")
      setToast({ message: `Cita marcada como "${nuevoEstado}"`, type: "success" })
      fetchItems()
    } catch (err) {
      setToast({ message: err.message, type: "error" })
    }
  }

  const formatFecha = (fh) => {
    if (!fh) return { fecha: "—", hora: "—" }
    const d = new Date(fh)
    if (isNaN(d.getTime())) return { fecha: fh.split("T")[0], hora: fh.split("T")[1]?.slice(0, 5) || "—" }
    return {
      fecha: d.toLocaleDateString("es-MX"),
      hora: d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false }),
    }
  }

  return (
    <div className="module-page">
      <button className="module-back" onClick={() => navigate("/dashboard")}>
        <span className="module-back__arrow">&larr;</span> Volver al inicio
      </button>
      <div className="module-header">
        <div className="header-description">
          <h1>Citas</h1>
          <p>Agenda y gestión de citas de la clínica</p>
        </div>
        <button className="module-btn module-btn--primary" onClick={openCreateModal}>
          + Nueva cita
        </button>
      </div>

      <div className="filter-bar">
        <label className="filter-label">Fecha
          <input type="date" value={filtroFecha} onChange={(e) => setFiltroFecha(e.target.value)} />
        </label>
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          <option>Agendada</option>
          <option>En Progreso</option>
          <option>Completada</option>
          <option>Cancelada</option>
        </select>
        <select value={filtroMedico} onChange={(e) => setFiltroMedico(e.target.value)}>
          <option value="">Todos los médicos</option>
          {medicos.map((m) => (
            <option key={m.id_medico} value={m.id_medico}>{m.nombre_completo}</option>
          ))}
        </select>
        <button className="module-btn module-btn--primary" onClick={fetchItems}>Consultar</button>
        <button className="module-btn module-btn--outline" onClick={() => {
          setFiltroFecha(today()); setFiltroEstado(""); setFiltroMedico("")
          fetchItems()
        }}>Hoy</button>
      </div>

      <div className="module-card">
        {loading ? (
          <p style={{ textAlign: "center", padding: "2rem", color: "#6b7a92" }}>
            <span className="loading-text">
              <span className="spinner spinner--sm" />
              Cargando...
            </span>
          </p>
        ) : items.length === 0 ? (
          <p style={{ textAlign: "center", padding: "2rem", color: "#6b7a92" }}>
            No hay citas para el {new Date(filtroFecha + "T12:00:00").toLocaleDateString("es-MX")}
          </p>
        ) : (
          groupedByMedico.map(([medicoId, citas]) => (
            <div key={medicoId}>
              <div className="agenda-doctor-header">
                <span className="agenda-doctor-avatar">
                  {medicoMap[medicoId]?.split(" ").map((w) => w[0]).join("").slice(0, 2) || `M${medicoId}`}
                </span>
                <div>
                  <strong>{medicoMap[medicoId] || `Médico #${medicoId}`}</strong>
                  <span className="agenda-doctor-count">{citas.length} cita{citas.length !== 1 ? "s" : ""}</span>
                </div>
              </div>
              <table className="module-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Hora</th>
                    <th>Paciente</th>
                    <th>Servicio</th>
                    <th>Motivo</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {citas.map((c) => {
                    const cid = c.id ?? c.id_cita
                    const { hora } = formatFecha(c.fecha_hora)
                    return (
                      <tr key={cid}>
                        <td>{cid}</td>
                        <td>{hora}</td>
                        <td>{c.paciente || pacienteMap[c.id_paciente] || `Paciente #${c.id_paciente}`}</td>
                        <td>{c.servicio || servicioMap[c.id_servicio] || `Servicio #${c.id_servicio}`}</td>
                        <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.motivo_visita || "—"}</td>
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
                            <button
                              className="module-btn module-btn--sm module-btn--outline"
                              onClick={() => openEditModal(cid)}
                            >
                              Editar
                            </button>
                            {c.estado !== "Cancelada" && c.estado !== "Completada" && (
                              <button
                                className="module-btn module-btn--sm module-btn--warning"
                                onClick={() => promptEstado(cid, c.estado)}
                              >
                                {c.estado === "Agendada" ? "Iniciar" : "Completar"}
                              </button>
                            )}
                            <button
                              className="module-btn module-btn--sm module-btn--danger"
                              onClick={() => handleDelete(cid)}
                              disabled={c.estado === "Cancelada" || c.estado === "Completada"}
                            >
                              Cancelar
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ))
        )}
      </div>

      {modalMode === "create" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nueva cita</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleCreate}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Paciente</label>
                  <select name="id_paciente" value={form.id_paciente} onChange={handleChange} required>
                    <option value="">Seleccionar paciente</option>
                    {pacientes.map((p) => (
                      <option key={p.id_paciente} value={p.id_paciente}>{p.nombre} {p.apellidos}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Médico</label>
                  <select name="id_medico" value={form.id_medico} onChange={handleChange} required>
                    <option value="">Seleccionar médico</option>
                    {medicos.map((m) => (
                      <option key={m.id_medico} value={m.id_medico}>{m.nombre_completo}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Servicio</label>
                  <select name="id_servicio" value={form.id_servicio} onChange={handleChange} required>
                    <option value="">Seleccionar servicio</option>
                    {servicios.map((s) => (
                      <option key={s.id_servicio} value={s.id_servicio}>{s.nombre_servicio}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Motivo de visita</label>
                  <textarea name="motivo_visita" value={form.motivo_visita} onChange={handleChange} rows={2} />
                </div>
              </div>
              <div className="modal-divider" />
              <div className="modal-body">
                <label className="form-group-label">Selecciona fecha y hora</label>
                <div className="cal-row">
                  <div className="cal-box">
                    <div className="cal-header">
                      <button type="button" className="cal-nav" onClick={prevMonth}>&lt;</button>
                      <span className="cal-title">{MONTHS[calMonth]} {calYear}</span>
                      <button type="button" className="cal-nav" onClick={nextMonth}>&gt;</button>
                    </div>
                    <div className="cal-grid">
                      {DAYS.map((d) => (
                        <div key={d} className="cal-day-name">{d}</div>
                      ))}
                      {calendarDays.map((date, i) => (
                        <div key={i}
                          className={`cal-day${!date ? " cal-day--empty" : ""}${date && date.getTime() === todayDate.getTime() ? " cal-day--today" : ""}${date && calDate && date.getTime() === calDate.getTime() ? " cal-day--selected" : ""}${date && isPastDay(date) ? " cal-day--past" : ""}`}
                          onClick={() => date && handleSelectDate(date)}
                        >
                          {date ? date.getDate() : ""}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="slots-box">
                    {!calDate ? (
                      <p className="slots-hint">Elige un día</p>
                    ) : (
                      <>
                        <p className="slots-date">
                          {calDate.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}
                        </p>
                        <div className="slots-grid">
                          {SLOTS.map((slot) => (
                            <button key={slot} type="button"
                              className={`slot-btn${calSlot === slot ? " slot-btn--selected" : ""}`}
                              onClick={() => setCalSlot(slot)}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="module-btn module-btn--outline" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="module-btn module-btn--primary" disabled={saving}>
                  {saving ? <><span className="spinner spinner--sm" /> Guardando...</> : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalMode === "edit" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar cita</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            {(form.estado === "Cancelada" || form.estado === "Completada") && (
              <div className="modal-error" style={{ margin: "0.75rem 1.5rem 0", background: "#fefcbf", color: "#744210" }}>
                Esta cita está {form.estado.toLowerCase()}, no se pueden guardar cambios.
              </div>
            )}
            <form onSubmit={handleEdit}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Paciente</label>
                  <select name="id_paciente" value={form.id_paciente} disabled>
                    {pacientes.map((p) => (
                      <option key={p.id_paciente} value={p.id_paciente}>{p.nombre} {p.apellidos}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Médico</label>
                  <select name="id_medico" value={form.id_medico} disabled>
                    {medicos.map((m) => (
                      <option key={m.id_medico} value={m.id_medico}>{m.nombre_completo}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Servicio</label>
                  <select name="id_servicio" value={form.id_servicio} onChange={handleChange} required
                    disabled={form.estado === "Cancelada" || form.estado === "Completada"}>
                    <option value="">Seleccionar servicio</option>
                    {servicios.map((s) => (
                      <option key={s.id_servicio} value={s.id_servicio}>{s.nombre_servicio}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Fecha y hora</label>
                  <input type="datetime-local" name="fecha_hora" value={form.fecha_hora} onChange={handleChange} required
                    disabled={form.estado === "Cancelada" || form.estado === "Completada"} />
                </div>
                <div className="form-group">
                  <label>Motivo de visita</label>
                  <textarea name="motivo_visita" value={form.motivo_visita} onChange={handleChange} rows={2}
                    disabled={form.estado === "Cancelada" || form.estado === "Completada"} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="module-btn module-btn--outline" onClick={closeModal}>Cerrar</button>
                <button type="submit" className="module-btn module-btn--primary"
                  disabled={saving || form.estado === "Cancelada" || form.estado === "Completada"}>
                  {saving ? <><span className="spinner spinner--sm" /> Guardando...</> : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmDelete !== null}
        title="Cancelar cita"
        message="¿Estás seguro de cancelar esta cita?"
        confirmLabel="Cancelar cita"
        cancelLabel="Volver"
        danger
        onConfirm={executeDelete}
        onCancel={() => setConfirmDelete(null)}
      />
      <ConfirmModal
        open={confirmEstado !== null}
        title={`Cambiar estado a "${nuevoEstado}"`}
        message={`¿Estás seguro de marcar esta cita como "${nuevoEstado}"?`}
        confirmLabel="Confirmar"
        cancelLabel="Volver"
        onConfirm={executeEstado}
        onCancel={() => setConfirmEstado(null)}
      />
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  )
}
