import { useNavigate } from "react-router-dom"
import { useState, useEffect, useMemo } from "react"
import "./Landing.css"

const API_PUBLIC = "https://tworkplate-api.onrender.com/api/public"

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]

const SLOTS = []
for (let h = 8; h <= 17; h++) {
  SLOTS.push(`${String(h).padStart(2, "0")}:00`)
  SLOTS.push(`${String(h).padStart(2, "0")}:30`)
}

export default function Landing() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [servicios, setServicios] = useState([])
  const [medicos, setMedicos] = useState([])
  const [loadingServicios, setLoadingServicios] = useState(true)
  const [loadingMedicos, setLoadingMedicos] = useState(true)

  useEffect(() => {
    const fetchServicios = async () => {
      try {
        const res = await fetch(`${API_PUBLIC}/servicios`)
        const data = await res.json()
        if (data.success) setServicios(data.data)
      } catch {
        // ignore
      } finally {
        setLoadingServicios(false)
      }
    }
    const fetchMedicos = async () => {
      try {
        const res = await fetch(`${API_PUBLIC}/medicos`)
        const data = await res.json()
        if (data.success) setMedicos(data.data)
      } catch {
        // ignore
      } finally {
        setLoadingMedicos(false)
      }
    }
    fetchServicios()
    fetchMedicos()
  }, [])

  const scrollTo = (id) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-nav__inner">
          <div className="landing-nav__logo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <span className="landing-nav__logo-text">Admin Clinic</span>
          </div>
          <div className={`landing-nav__links ${menuOpen ? "landing-nav__links--open" : ""}`}>
            <button onClick={() => scrollTo("servicios")}>Servicios</button>
            <button onClick={() => scrollTo("doctores")}>Doctores</button>
            <button onClick={() => scrollTo("contacto")}>Contacto</button>
            <button className="landing-nav__btn" onClick={() => scrollTo("agendar")}>Agendar cita</button>
            <button className="landing-nav__btn landing-nav__btn--outline" onClick={() => navigate("/login")}>Iniciar sesión</button>
          </div>
          <button className="landing-nav__hamburger" onClick={() => setMenuOpen((v) => !v)}>
            <span /><span /><span />
          </button>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-hero__bg" />
        <div className="landing-hero__content">
          <h1>Tu salud en las mejores manos</h1>
          <p>
            Atención médica de calidad con profesionales certificados.
            Agenda tu cita en línea y recibe el cuidado que mereces.
          </p>
          <div className="landing-hero__actions">
            <button className="landing-btn landing-btn--primary" onClick={() => scrollTo("agendar")}>
              Agendar cita
            </button>
            <button className="landing-btn landing-btn--outline" onClick={() => scrollTo("servicios")}>
              Ver servicios
            </button>
          </div>
        </div>
      </section>

      <section id="servicios" className="landing-section">
        <div className="landing-section__inner">
          <h2 className="landing-section__title">Nuestros servicios</h2>
          <p className="landing-section__subtitle">
            Ofrecemos una amplia gama de servicios médicos para cuidar de ti y tu familia.
          </p>
          {loadingServicios ? (
            <p style={{ textAlign: "center", color: "#6b7a92" }}>Cargando servicios...</p>
          ) : (
            <div className="landing-grid-3">
              {servicios.map((s) => (
                <div key={s.id_servicio} className="landing-card">
                  <span className="landing-card__icon">🩺</span>
                  <h3>{s.nombre_servicio}</h3>
                  <p>{s.descripcion}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="doctores" className="landing-section landing-section--alt">
        <div className="landing-section__inner">
          <h2 className="landing-section__title">Nuestro equipo médico</h2>
          <p className="landing-section__subtitle">
            Profesionales certificados con amplia experiencia en cada especialidad.
          </p>
          {loadingMedicos ? (
            <p style={{ textAlign: "center", color: "#6b7a92" }}>Cargando médicos...</p>
          ) : (
            <div className="landing-grid-3">
              {medicos.map((m) => (
                <div key={m.id_medico} className="landing-card landing-card--doctor">
                  <div className="landing-card__avatar">
                    {m.nombre_completo?.split(" ").map((w) => w[0]).join("").slice(0, 2) || "MD"}
                  </div>
                  <h3>{m.nombre_completo}</h3>
                  <p>{m.especialidad}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="agendar" className="landing-section">
        <div className="landing-section__inner">
          <h2 className="landing-section__title">Agenda tu cita</h2>
          <p className="landing-section__subtitle">
            Elige el día y horario que mejor te acomode.
          </p>
          <CitaForm servicios={servicios} medicos={medicos} />
        </div>
      </section>

      <section id="contacto" className="landing-section landing-section--alt">
        <div className="landing-section__inner">
          <h2 className="landing-section__title">Contacto</h2>
          <p className="landing-section__subtitle">
            Estamos para servirte. Encuéntranos o escríbenos.
          </p>
          <div className="landing-grid-3 landing-contact">
            <div className="landing-card">
              <span className="landing-card__icon">📍</span>
              <h3>Dirección</h3>
              <p>Av. Principal 123, Col. Centro, Ciudad</p>
            </div>
            <div className="landing-card">
              <span className="landing-card__icon">📞</span>
              <h3>Teléfono</h3>
              <p>(555) 123-4567</p>
            </div>
            <div className="landing-card">
              <span className="landing-card__icon">✉️</span>
              <h3>Email</h3>
              <p>contacto@tworkplate-clinica.com</p>
            </div>
          </div>
          <div className="landing-map-placeholder">
            <span>🗺️</span>
            <p>Aquí iría un mapa interactivo</p>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <p>&copy; {new Date().getFullYear()} TWorkplate Clínica. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}

function CitaForm({ servicios, medicos }) {
  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  const [month, setMonth] = useState(today.getMonth())
  const [year, setYear] = useState(today.getFullYear())
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [selectedMedico, setSelectedMedico] = useState("")
  const [selectedServicio, setSelectedServicio] = useState("")
  const [nombre, setNombre] = useState("")
  const [telefono, setTelefono] = useState("")
  const [email, setEmail] = useState("")
  const [notas, setNotas] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState(null)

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
    setSelectedDate(null)
    setSelectedSlot(null)
  }

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
    setSelectedDate(null)
    setSelectedSlot(null)
  }

  const isPast = (date) => {
    const d = new Date(date)
    d.setHours(0, 0, 0, 0)
    return d <= today
  }

  const isToday = (date) => {
    const d = new Date(date)
    d.setHours(0, 0, 0, 0)
    return d.getTime() === today.getTime()
  }

  const handleSelectDate = (date) => {
    if (isPast(date) && !isToday(date)) return
    setSelectedDate(date)
    setSelectedSlot(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedDate || !selectedSlot) {
      setError("Selecciona un día y horario disponible")
      return
    }
    setError("")
    setSending(true)
    const fechaStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`
    const notasFinal = `Fecha preferente: ${fechaStr} ${selectedSlot}.${selectedMedico ? ` Médico: ${selectedMedico}.` : ""}${notas ? ` ${notas}` : ""}`
    const body = {
      nombre_completo: nombre,
      telefono,
      email,
      servicio: selectedServicio,
      notas: notasFinal,
    }
    try {
      const res = await fetch(`${API_PUBLIC}/solicitar-cita`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || "Error al enviar solicitud")
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  if (result) {
    return (
      <div className="landing-form-ok">
        <span className="landing-form-ok__icon">✓</span>
        <h3>Solicitud enviada</h3>
        <p>{result.message || "Te contactaremos pronto para confirmar tu cita."}</p>
      </div>
    )
  }

  const isSlotPast = (slot) => {
    if (!selectedDate) return false
    const now = new Date()
    const slotDate = new Date(selectedDate)
    const [h, m] = slot.split(":").map(Number)
    slotDate.setHours(h, m, 0, 0)
    return slotDate <= now
  }

  return (
    <form className="landing-form" onSubmit={handleSubmit}>
      {error && <div className="landing-form__error">{error}</div>}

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
              <div key={i} className={`cal-day${!date ? " cal-day--empty" : ""}${date && isToday(date) ? " cal-day--today" : ""}${date && selectedDate && date.getTime() === selectedDate.getTime() ? " cal-day--selected" : ""}${date && isPast(date) && !isToday(date) ? " cal-day--past" : ""}`}
                onClick={() => date && handleSelectDate(date)}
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
                <div className="booking-fields">
                  <input placeholder="Nombre completo" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
                  <input placeholder="Teléfono" value={telefono} onChange={(e) => setTelefono(e.target.value)} required />
                  <input type="email" placeholder="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  <select value={selectedServicio} onChange={(e) => setSelectedServicio(e.target.value)} required>
                    <option value="">Selecciona un servicio</option>
                    {servicios.map((s) => (
                      <option key={s.id_servicio} value={s.nombre_servicio}>{s.nombre_servicio}</option>
                    ))}
                  </select>
                  <select value={selectedMedico} onChange={(e) => setSelectedMedico(e.target.value)}>
                    <option value="">Sin preferencia de médico</option>
                    {medicos.map((m) => (
                      <option key={m.id_medico} value={m.nombre_completo}>{m.nombre_completo}</option>
                    ))}
                  </select>
                  <textarea placeholder="Notas adicionales (opcional)" value={notas} onChange={(e) => setNotas(e.target.value)} rows={2} />
                  <button type="submit" className="landing-btn landing-btn--primary" disabled={sending}>
                    {sending ? "Enviando..." : "Solicitar cita"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </form>
  )
}
