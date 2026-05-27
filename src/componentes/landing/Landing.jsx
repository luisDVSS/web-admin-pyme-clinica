import { useNavigate } from "react-router-dom"
import { useState } from "react"
import "./Landing.css"

export default function Landing() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const scrollTo = (id) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="landing">
      {/* ─── Navbar ─────────────────────────────── */}
      <nav className="landing-nav">
        <div className="landing-nav__inner">
          <div className="landing-nav__logo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <span className="landing-nav__logo-icon">⚙</span>
            <span className="landing-nav__logo-text">TWorkplate</span>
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

      {/* ─── Hero ───────────────────────────────── */}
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

      {/* ─── Servicios ──────────────────────────── */}
      <section id="servicios" className="landing-section">
        <div className="landing-section__inner">
          <h2 className="landing-section__title">Nuestros servicios</h2>
          <p className="landing-section__subtitle">
            Ofrecemos una amplia gama de servicios médicos para cuidar de ti y tu familia.
          </p>
          <div className="landing-grid-3">
            {[
              { icon: "🩺", title: "Consulta General", desc: "Atención primaria para diagnóstico y tratamiento de padecimientos comunes." },
              { icon: "👶", title: "Pediatría", desc: "Cuidado especializado para la salud de niños y adolescentes." },
              { icon: "🦷", title: "Odontología", desc: "Limpieza, revisión y tratamientos dentales profesionales." },
              { icon: "🫁", title: "Rayos X", desc: "Estudios de imagen para diagnóstico preciso." },
              { icon: "🧪", title: "Análisis Clínicos", desc: "Laboratorio completo con resultados rápidos y confiables." },
              { icon: "💉", title: "Vacunación", desc: "Esquemas de vacunación para todas las edades." },
            ].map((s) => (
              <div key={s.title} className="landing-card">
                <span className="landing-card__icon">{s.icon}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Doctores ───────────────────────────── */}
      <section id="doctores" className="landing-section landing-section--alt">
        <div className="landing-section__inner">
          <h2 className="landing-section__title">Nuestro equipo médico</h2>
          <p className="landing-section__subtitle">
            Profesionales certificados con amplia experiencia en cada especialidad.
          </p>
          <div className="landing-grid-3">
            {[
              { nombre: "Dr. Carlos García", esp: "Medicina General", avatar: "CG" },
              { nombre: "Dra. Laura Torres", esp: "Pediatría", avatar: "LT" },
              { nombre: "Dr. Roberto Hernández", esp: "Odontología", avatar: "RH" },
            ].map((d) => (
              <div key={d.nombre} className="landing-card landing-card--doctor">
                <div className="landing-card__avatar">{d.avatar}</div>
                <h3>{d.nombre}</h3>
                <p>{d.esp}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Agendar cita ──────────────────────── */}
      <section id="agendar" className="landing-section">
        <div className="landing-section__inner">
          <h2 className="landing-section__title">Agenda tu cita</h2>
          <p className="landing-section__subtitle">
            Solicita una cita y nos pondremos en contacto contigo para confirmar.
          </p>
          <CitaForm />
        </div>
      </section>

      {/* ─── Contacto ───────────────────────────── */}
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

      {/* ─── Footer ─────────────────────────────── */}
      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <p>&copy; {new Date().getFullYear()} TWorkplate Clínica. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}

function CitaForm() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ nombre: "", telefono: "", email: "", servicio: "", mensaje: "" })

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  if (sent) {
    return (
      <div className="landing-form-ok">
        <span className="landing-form-ok__icon">✓</span>
        <h3>Solicitud enviada</h3>
        <p>Te contactaremos pronto para confirmar tu cita.</p>
      </div>
    )
  }

  return (
    <form className="landing-form" onSubmit={handleSubmit}>
      <div className="landing-form__row">
        <input name="nombre" placeholder="Nombre completo" value={form.nombre} onChange={handleChange} required />
        <input name="telefono" placeholder="Teléfono" value={form.telefono} onChange={handleChange} required />
      </div>
      <div className="landing-form__row">
        <input name="email" type="email" placeholder="Correo electrónico" value={form.email} onChange={handleChange} required />
        <select name="servicio" value={form.servicio} onChange={handleChange} required>
          <option value="">Selecciona un servicio</option>
          <option>Consulta General</option>
          <option>Pediatría</option>
          <option>Odontología</option>
          <option>Rayos X</option>
          <option>Análisis Clínicos</option>
        </select>
      </div>
      <textarea name="mensaje" placeholder="Notas adicionales (opcional)" value={form.mensaje} onChange={handleChange} rows={3} />
      <button type="submit" className="landing-btn landing-btn--primary">Solicitar cita</button>
    </form>
  )
}
