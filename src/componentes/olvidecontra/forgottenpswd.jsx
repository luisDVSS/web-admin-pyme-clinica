import { useState } from "react"
import { useNavigate } from "react-router-dom"
import "./forgottenpswd.css"

export default function Recuperar() {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <div className="auth-shell">
      <div className="auth-brand">
        <div className="auth-brand__inner">
          <div className="auth-brand__logo">
            <span className="auth-brand__logo-icon">⚙</span>
            <span className="auth-brand__logo-name">TWorkplate Clinic</span>
          </div>
          <div className="auth-brand__tagline">
            ¿Olvidaste tu
            <br />
            <em>contraseña?</em>
          </div>
          <div className="auth-brand__features">
            <div className="auth-brand__feature">
              <span className="auth-brand__feature-dot" />
              Te enviaremos un enlace de recuperación
            </div>
            <div className="auth-brand__feature">
              <span className="auth-brand__feature-dot" />
              Revisa tu bandeja de entrada
            </div>
            <div className="auth-brand__feature">
              <span className="auth-brand__feature-dot" />
              Sin spam, sin compromiso
            </div>
          </div>
        </div>
        <div className="auth-brand__grid" aria-hidden="true">
          {Array.from({ length: 64 }).map((_, i) => (
            <div key={i} className="auth-brand__grid-cell" />
          ))}
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-wrap">
          <div className="auth-form__header">
            <h1 className="auth-form__title">Recuperar acceso</h1>
            <p className="auth-form__subtitle">
              Ingresa tu correo y te enviaremos las instrucciones
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {sent && (
              <div className="auth-form__success">
                <span className="auth-form__success-icon">✓</span>
                Revisa tu correo. Si la cuenta existe, recibirás un enlace.
              </div>
            )}

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="rec-email">
                Correo electrónico
              </label>
              <input
                id="rec-email"
                type="email"
                className="auth-field__input"
                placeholder="tucorreo@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                disabled={sent}
              />
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={sent}
            >
              {sent ? "Enlace enviado" : "Enviar instrucciones"}
            </button>

            <div className="auth-divider">
              <span className="auth-divider__line" />
              <span className="auth-divider__text">o</span>
              <span className="auth-divider__line" />
            </div>

            <button
              type="button"
              className="auth-oauth-btn"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() => navigate("/login")}
            >
              Volver al inicio de sesión
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
