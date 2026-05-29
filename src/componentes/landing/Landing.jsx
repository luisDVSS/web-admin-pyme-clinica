import { useNavigate } from "react-router-dom"
import { useState, useEffect } from "react"
import "./Landing.css"

const API_PUBLIC = "https://tworkplate-api.onrender.com/api/public"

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
            <span className="landing-nav__logo-text">TWorkplate Clinic</span>
          </div>
          <div className={`landing-nav__links ${menuOpen ? "landing-nav__links--open" : ""}`}>
            <button onClick={() => scrollTo("servicios")}>Servicios</button>
            <button onClick={() => scrollTo("doctores")}>Doctores</button>
            <button onClick={() => scrollTo("contacto")}>Contacto</button>
            <button className="landing-nav__btn landing-nav__btn--outline" onClick={() => navigate("/login")}>Iniciar sesi&oacute;n</button>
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
            Atencion medica de calidad con profesionales certificados.
            Agenda tu cita en linea y recibe el cuidado que mereces.
          </p>
          <div className="landing-hero__actions">
            <button className="landing-btn landing-btn--primary" onClick={() => navigate("/registro")}>
              Registrarme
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
            Ofrecemos una amplia gama de servicios medicos para cuidar de ti y tu familia.
          </p>
          {loadingServicios ? (
            <p style={{ textAlign: "center", color: "#6b7a92" }}>Cargando servicios...</p>
          ) : (
            <div className="landing-grid-3">
              {servicios.map((s) => (
                <div key={s.id_servicio} className="landing-card">
                  <span className="landing-card__icon">
                    <svg viewBox="0 -960 960 960">
                      <path d="M420-280h120v-100h100v-120H540v-100H420v100H320v120h100v100ZM160-120v-480l320-240 320 240v480H160Zm80-80h480v-360L480-740 240-560v360Zm240-270Z"/>
                    </svg>
                  </span>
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
          <h2 className="landing-section__title">Nuestro equipo medico</h2>
          <p className="landing-section__subtitle">
            Profesionales certificados con amplia experiencia en cada especialidad.
          </p>
          {loadingMedicos ? (
            <p style={{ textAlign: "center", color: "#6b7a92" }}>Cargando medicos...</p>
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

      <section id="contacto" className="landing-section landing-section--alt">
        <div className="landing-section__inner">
          <h2 className="landing-section__title">Contacto</h2>
          <p className="landing-section__subtitle">
            Estamos para servirte. Encuentranos o escribenos.
          </p>
          <div className="landing-grid-3 landing-contact">
            <div className="landing-card">
              <span className="landing-card__icon">
                <svg viewBox="0 -960 960 960">
                  <path d="M536.5-503.5Q560-527 560-560t-23.5-56.5Q513-640 480-640t-56.5 23.5Q400-593 400-560t23.5 56.5Q447-480 480-480t56.5-23.5ZM480-186q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z"/>
                </svg>
              </span>
              <h3>Direccion</h3>
              <p>Fac. de Ingeniería Mochis, UAS, Ciudad Universitaria, Los Mochis, Sin.</p>
            </div>
            <div className="landing-card">
              <span className="landing-card__icon">
                <svg viewBox="0 -960 960 960">
                  <path d="M162-120q-18 0-30-12t-12-30v-162q0-13 9-23.5t23-14.5l138-28q14-2 28.5 2.5T342-374l94 94q38-22 72-48.5t65-57.5q33-32 60.5-66.5T681-524l-97-98q-8-8-11-19t-1-27l26-140q2-13 13-22.5t25-9.5h162q18 0 30 12t12 30q0 125-54.5 247T631-329Q531-229 409-174.5T162-120Zm556-480q17-39 26-79t14-81h-88l-18 94 66 66ZM360-244l-66-66-94 20v88q41-3 81-14t79-28Zm358-356ZM360-244Z"/>
                </svg>
              </span>
              <h3>Telefono</h3>
              <p>(555) 123-4567</p>
            </div>
            <div className="landing-card">
              <span className="landing-card__icon">
                <svg viewBox="0 -960 960 960">
                  <path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z"/>
                </svg>
              </span>
              <h3>Email</h3>
              <p>contacto@tworkplate-clinica.com</p>
            </div>
          </div>
          <div className="landing-map-placeholder">
            <iframe
              src="https://www.google.com/maps?q=25.8146408,-108.9798737&z=16&output=embed"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ubicacion"
            />
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <p>&copy; {new Date().getFullYear()} TWorkplate Clinic. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}
