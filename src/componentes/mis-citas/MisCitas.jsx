import { useState, useEffect, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import "../module-common.css"
import "./MisCitas.css"

const API = "https://tworkplate-api.onrender.com/api"
const API_PUBLIC = "https://tworkplate-api.onrender.com/api/public"

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]

const SLOTS = []
for (let h = 8; h <= 17; h++) {
  SLOTS.push(`${String(h).padStart(2, "0")}:00`)
  SLOTS.push(`${String(h).padStart(2, "0")}:30`)
}

export default function MisCitas() {
  const navigate = useNavigate()
  const { user, token, logout } = useAuth()

  // tab: "agendar" | "historial"
  const [tab, setTab] = useState("historial")

  // ── historial ──
  const [citas, setCitas] = useState([])
  const [loadingCitas, setLoadingCitas] = useState(true)
  const [confirmCancel, setConfirmCancel] = useState(null)
  const [cancelando, setCancelando] = useState(false)
  const [toast, setToast] = useState({ message: "", type: "" })

  // ── agendar ──
  const [servicios, setServicios] = useState([])
  const [medicos, setMedicos] = useState([])
  const [loadingData, setLoadingData] = useState(true)
  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }, [])
  const [month, setMonth] = useState(today.getMonth())
  const [year, setYear] = useState(today.getFullYear())
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [selectedServicio, setSelectedServicio] = useState("")
  const [selectedMedico, setSelectedMedico] = useState("")
  const [motivo, setMotivo] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)

  const executeLogout = () => {
    logout()
    navigate("/")
  }

  const fetchCitas = async () => {
    setLoadingCitas(true)
    try {
      const res = await fetch(`${API}/citas`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.status === 401) {
        logout()
        navigate("/login", { replace: true })
        return
      }
      if (data.success) setCitas(data.data || [])
    } catch {
      // ignore
    } finally {
      setLoadingCitas(false)
    }
  }

  useEffect(() => {
    const load = async () => {
      try {
        const [srvRes, medRes] = await Promise.all([
          fetch(`${API_PUBLIC}/servicios`),
          fetch(`${API_PUBLIC}/medicos`),
        ])
        const srvData = await srvRes.json()
        const medData = await medRes.json()
        if (srvData.success) setServicios(srvData.data || [])
        if (medData.success) setMedicos(medData.data || [])
      } catch {
        // ignore
      } finally {
        setLoadingData(false)
      }
    }
    load()
  }, [])

  // fetch historial on mount and after successful booking
  useEffect(() => {
    fetchCitas()
  }, [])

  const handleCancel = async () => {
    const id = confirmCancel
    setConfirmCancel(null)
    setCancelando(true)
    try {
      const res = await fetch(`${API}/citas/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.status === 401) {
        logout()
        navigate("/login", { replace: true })
        return
      }
      if (!res.ok) throw new Error(data.message || "Error al cancelar cita")
      setToast({ message: "Cita cancelada exitosamente", type: "success" })
      fetchCitas()
    } catch (err) {
      setToast({ message: err.message, type: "error" })
    } finally {
      setCancelando(false)
    }
  }

  // ── calendar helpers ──
  const calendarDays = useMemo(() => {
    const first = new Date(year, month, 1)
    const last = new Date(year, month + 1, 0)
    const startPad = first.getDay()
    const days = []
    for (let i = 0; i < startPad; i++) days.push(null)
    for (let d = 1; d <= last.getDate(); d++) days.push(new Date(year, month, d))
    return days
  }, [month, year])

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
    setSelectedDate(null); setSelectedSlot(null)
  }

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
    setSelectedDate(null); setSelectedSlot(null)
  }

  const isPast = (date) => {
    const d = new Date(date); d.setHours(0, 0, 0, 0)
    return d <= today
  }

  const isToday = (date) => {
    const d = new Date(date); d.setHours(0, 0, 0, 0)
    return d.getTime() === today.getTime()
  }

  const isSlotPast = (slot) => {
    if (!selectedDate) return false
    const now = new Date()
    const slotDate = new Date(selectedDate)
    const [h, m] = slot.split(":").map(Number)
    slotDate.setHours(h, m, 0, 0)
    return slotDate <= now
  }

  const handleSelectDate = (date) => {
    if (!date || (isPast(date) && !isToday(date))) return
    setSelectedDate(date)
    setSelectedSlot(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedDate || !selectedSlot || !selectedServicio || !selectedMedico) {
      setError("Completa todos los campos obligatorios.")
      return
    }
    setError("")
    setSending(true)
    const fechaStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`
    const fechaHora = `${fechaStr}T${selectedSlot}:00`

    try {
      const res = await fetch(`${API}/citas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_medico: Number(selectedMedico),
          id_servicio: Number(selectedServicio),
          fecha_hora: fechaHora,
          motivo_visita: motivo,
        }),
      })
      const data = await res.json()

      if (res.status === 401) {
        logout()
        navigate("/login", { replace: true })
        return
      }
      if (res.status === 409) {
        setError("El médico seleccionado ya tiene una cita agendada en ese horario. Por favor, selecciona una hora distinta.")
        return
      }
      if (!res.ok) {
        setError(data.message || data.error || "Error al agendar la cita.")
        return
      }
      setSuccess(true)
      fetchCitas()
    } catch {
      setError("Error de conexión. Intenta de nuevo.")
    } finally {
      setSending(false)
    }
  }

  const resetForm = () => {
    setSuccess(false)
    setSelectedDate(null)
    setSelectedSlot(null)
    setSelectedServicio("")
    setSelectedMedico("")
    setMotivo("")
    setError("")
  }

  // ── helpers for display ──
  const medicoNombre = (id) => {
    const m = medicos.find(m => m.id_medico === id)
    return m ? m.nombre_completo : "—"
  }

  const servicioNombre = (id) => {
    const s = servicios.find(s => s.id_servicio === id)
    return s ? s.nombre_servicio : "—"
  }

  const formatFecha = (fechaStr) => {
    const d = new Date(fechaStr)
    return d.toLocaleDateString("es-MX", {
      year: "numeric", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    })
  }

  const estadoBadge = (estado) => {
    const cls = estado === "Agendada" ? "mc-badge mc-badge--pending"
      : estado === "En Progreso" ? "mc-badge mc-badge--active"
      : estado === "Completada" ? "mc-badge mc-badge--done"
      : "mc-badge mc-badge--cancelled"
    return <span className={cls}>{estado}</span>
  }

  if (!user?.id_paciente) {
    return (
      <div className="mc">
        <nav className="mc-nav">
          <span className="mc-nav__logo">TWorkplate Clinic</span>
          <button onClick={() => navigate("/")} className="mc-nav__link">Inicio</button>
        </nav>
        <div className="mc-center">
          <h2>Acceso restringido</h2>
          <p>Debes iniciar sesión como paciente para agendar citas.</p>
          <button className="mc-btn mc-btn--primary" onClick={() => navigate("/login")}>Iniciar sesión</button>
        </div>
      </div>
    )
  }

  return (
    <div className="mc">
      <nav className="mc-nav">
        <span className="mc-nav__logo">TWorkplate Clinic</span>
        <div className="mc-nav__right">
          <span className="mc-nav__user">{user?.nombre_usuario}</span>
          <button onClick={() => setConfirmLogout(true)} className="mc-nav__link">Cerrar sesión</button>
        </div>
      </nav>

      <div className="mc-content">
        {/* Tabs */}
        <div className="mc-tabs">
          <button
            className={`mc-tab${tab === "historial" ? " mc-tab--active" : ""}`}
            onClick={() => setTab("historial")}
          >
            Mis citas
          </button>
          <button
            className={`mc-tab${tab === "agendar" ? " mc-tab--active" : ""}`}
            onClick={() => setTab("agendar")}
          >
            Agendar nueva
          </button>
        </div>

        {/* ── Historial ── */}
        {tab === "historial" && (
          <>
            {loadingCitas ? (
              <p className="mc-loading">
                <span className="loading-text">
                  <span className="spinner spinner--sm" /> Cargando citas...
                </span>
              </p>
            ) : citas.length === 0 ? (
              <div className="mc-empty">
                <p>No tienes citas registradas.</p>
                <button className="mc-btn mc-btn--primary" onClick={() => setTab("agendar")}>
                  Agendar una cita
                </button>
              </div>
            ) : (
              <div className="mc-list">
                {citas.map((c) => (
                  <div key={c.id_cita ?? c.id} className="mc-cita-card">
                    <div className="mc-cita-header">
                      <span className="mc-cita-id">Cita #{c.id_cita ?? c.id}</span>
                      {estadoBadge(c.estado)}
                    </div>
                    <div className="mc-cita-body">
                      <div className="mc-cita-row">
                        <span className="mc-cita-label">Fecha</span>
                        <span>{formatFecha(c.fecha_hora)}</span>
                      </div>
                      <div className="mc-cita-row">
                        <span className="mc-cita-label">Médico</span>
                        <span>{medicoNombre(c.id_medico)}</span>
                      </div>
                      <div className="mc-cita-row">
                        <span className="mc-cita-label">Servicio</span>
                        <span>{servicioNombre(c.id_servicio)}</span>
                      </div>
                      {c.motivo_visita && (
                        <div className="mc-cita-row">
                          <span className="mc-cita-label">Motivo</span>
                          <span>{c.motivo_visita}</span>
                        </div>
                      )}
                    </div>
                    {c.estado === "Agendada" && (
                      <div className="mc-cita-footer">
                        <button
                          className="mc-btn mc-btn--danger"
                          onClick={() => setConfirmCancel(c.id_cita ?? c.id)}
                          disabled={cancelando}
                        >
                          {cancelando ? <span className="spinner spinner--sm" /> : "Cancelar cita"}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Confirm cancel modal */}
            {confirmCancel && (
              <div className="modal-overlay" onClick={() => setConfirmCancel(null)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h2>Cancelar cita</h2>
                    <button className="modal-close" onClick={() => setConfirmCancel(null)}>&times;</button>
                  </div>
                  <div className="modal-body">
                    <p>¿Estás seguro de cancelar esta cita?</p>
                  </div>
                  <div className="modal-footer">
                    <button className="module-btn module-btn--outline" onClick={() => setConfirmCancel(null)}>
                      Volver
                    </button>
                    <button className="module-btn module-btn--danger" onClick={handleCancel} disabled={cancelando}>
                      {cancelando ? <><span className="spinner spinner--sm" /> Cancelando...</> : "Sí, cancelar cita"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── Agendar ── */}
        {tab === "agendar" && (
          success ? (
            <div className="mc-center" style={{ minHeight: "auto", padding: "3rem 0" }}>
              <div className="mc-success">
                <span className="mc-success__icon">✓</span>
                <h2>Cita agendada exitosamente</h2>
                <p>Tu cita ha sido registrada en estado &quot;Agendada&quot;.</p>
                <button className="mc-btn mc-btn--primary" onClick={resetForm}>
                  Agendar otra cita
                </button>
                <button className="mc-btn mc-btn--outline" style={{ marginLeft: "0.5rem" }} onClick={() => { setSuccess(false); setTab("historial") }}>
                  Ver mis citas
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="mc-title">Agendar cita</h1>
              <p className="mc-subtitle">Selecciona el médico, servicio, día y horario disponible.</p>

              {loadingData ? (
                <p className="mc-loading">
                  <span className="loading-text">
                    <span className="spinner spinner--sm" /> Cargando información...
                  </span>
                </p>
              ) : (
                <form className="mc-form" onSubmit={handleSubmit}>
                  {error && <div className="mc-error">{error}</div>}

                  <div className="mc-row">
                    <div className="mc-field">
                      <label>Médico</label>
                      <select value={selectedMedico} onChange={(e) => setSelectedMedico(e.target.value)} required>
                        <option value="">Selecciona un médico</option>
                        {medicos.map((m) => (
                          <option key={m.id_medico} value={m.id_medico}>{m.nombre_completo} — {m.especialidad}</option>
                        ))}
                      </select>
                    </div>
                    <div className="mc-field">
                      <label>Servicio</label>
                      <select value={selectedServicio} onChange={(e) => setSelectedServicio(e.target.value)} required>
                        <option value="">Selecciona un servicio</option>
                        {servicios.map((s) => (
                          <option key={s.id_servicio} value={s.id_servicio}>{s.nombre_servicio}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="booking-layout">
                    <div className="booking-calendar">
                      <div className="cal-header">
                        <button type="button" className="cal-nav" onClick={prevMonth}>&lt;</button>
                        <span className="cal-title">{MONTHS[month]} {year}</span>
                        <button type="button" className="cal-nav" onClick={nextMonth}>&gt;</button>
                      </div>
                      <div className="cal-grid">
                        {DAYS.map((d) => (
                          <div key={d} className="cal-day-name">{d}</div>
                        ))}
                        {calendarDays.map((date, i) => (
                          <div
                            key={i}
                            className={`cal-day${!date ? " cal-day--empty" : ""}${date && isToday(date) ? " cal-day--today" : ""}${date && selectedDate && date.getTime() === selectedDate.getTime() ? " cal-day--selected" : ""}${date && isPast(date) && !isToday(date) ? " cal-day--past" : ""}`}
                            onClick={() => handleSelectDate(date)}
                          >
                            {date ? date.getDate() : ""}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="booking-details">
                      {!selectedDate ? (
                        <p className="booking-hint">Selecciona un día en el calendario</p>
                      ) : (
                        <>
                          <p className="booking-date-label">
                            {selectedDate.toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                          </p>
                          <div className="booking-slots">
                            {SLOTS.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                className={`slot-btn${selectedSlot === slot ? " slot-btn--selected" : ""}${isSlotPast(slot) ? " slot-btn--past" : ""}`}
                                onClick={() => !isSlotPast(slot) && setSelectedSlot(slot)}
                                disabled={isSlotPast(slot)}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>

                          {selectedSlot && (
                            <div className="mc-motivo">
                              <label htmlFor="mc-motivo">Motivo de la visita (opcional)</label>
                              <textarea
                                id="mc-motivo"
                                placeholder="Describe brevemente el motivo de tu consulta"
                                value={motivo}
                                onChange={(e) => setMotivo(e.target.value)}
                                rows={3}
                              />
                              <button
                                type="submit"
                                className="mc-btn mc-btn--primary mc-btn--block"
                                disabled={sending}
                              >
                                {sending ? <><span className="spinner spinner--sm" /> Agendando...</> : "Confirmar cita"}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </form>
              )}
            </>
          )
        )}
      </div>

      {/* Toast */}
      {toast.message && (
        <div className={`mc-toast mc-toast--${toast.type}`}>
          <span>{toast.message}</span>
          <button className="mc-toast__close" onClick={() => setToast({ message: "", type: "" })}>&times;</button>
        </div>
      )}

      <ConfirmModal
        open={confirmLogout}
        title="Cerrar sesión"
        message="¿Estás seguro de que deseas cerrar sesión?"
        confirmLabel="Salir"
        cancelLabel="Cancelar"
        danger
        onConfirm={executeLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  )
}
