import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext"

import "../module-common.css"
import "./login.css";

export default function Login() {
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth()
  const onNavigateToForgot = () => navigate("/recuperar");
  const onNavigateToRegister = () => navigate("/registro");
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombreUsuario || !password) {
      setError("Completa todos los campos.");
      return;
    }
    setLoading(true)
    setError("")
    try {
      const user = await login(nombreUsuario, password)
      if (user.rol === "Paciente") {
        navigate("/mis-citas", { replace: true })
      } else {
        navigate("/dashboard", { replace: true })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="auth-shell">
      {/* Panel izquierdo — branding */}
      <div className="auth-brand">
        <div className="auth-brand__inner">
          <div className="auth-brand__logo">
            <span className="auth-brand__logo-name">TWorkplate Clinic</span>
          </div>
          <div className="auth-brand__tagline">
            Gestiona tu clínica
            <br />
            <em>de forma inteligente.</em>
          </div>
          <div className="auth-brand__features">
            <div className="auth-brand__feature">
              <span className="auth-brand__feature-dot" />
              Control de citas y expedientes clínicos
            </div>
            <div className="auth-brand__feature">
              <span className="auth-brand__feature-dot" />
              Administración de médicos, pacientes y servicios
            </div>
            <div className="auth-brand__feature">
              <span className="auth-brand__feature-dot" />
              Reportes y recetas médicas digitales
            </div>
          </div>
        </div>
        <div className="auth-brand__grid" aria-hidden="true">
          {Array.from({ length: 64 }).map((_, i) => (
            <div key={i} className="auth-brand__grid-cell" />
          ))}
        </div>
      </div>

      {/* Panel derecho — formulario */}
      <div className="auth-form-panel">
        <div className="auth-form-wrap">
          <button className="module-back" onClick={() => navigate("/")}>
            <span className="module-back__arrow">&larr;</span> Volver al inicio
          </button>
          <div className="auth-form__header">
            <h1 className="auth-form__title">Bienvenido de vuelta</h1>
            <p className="auth-form__subtitle">
              Inicia sesión para continuar con tu sistema
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="auth-form__error">
                <span className="auth-form__error-icon">!</span>
                {error}
              </div>
            )}

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="login-username">
                Correo electrónico
              </label>
              <input
                id="login-username"
                type="text"
                className="auth-field__input"
                placeholder="correo@ejemplo.com"
                value={nombreUsuario}
                onChange={(e) => setNombreUsuario(e.target.value)}
                autoComplete="username"
              />
            </div>

            <div className="auth-field">
              <div className="auth-field__label-row">
                <label className="auth-field__label" htmlFor="login-password">
                  Contraseña
                </label>
                <button
                  type="button"
                  className="auth-field__forgot"
                  onClick={onNavigateToForgot}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div className="auth-field__input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="auth-field__input auth-field__input--padded"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="auth-field__eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                >
                  {showPassword ? "○" : "●"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={`auth-submit${loading ? " auth-submit--loading" : ""}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="auth-submit__spinner" />
                  Iniciando sesión...
                </>
              ) : (
                "Iniciar sesión"
              )}
            </button>

            <div className="auth-divider">
              <span className="auth-divider__line" />
              <span className="auth-divider__text">o continúa con</span>
              <span className="auth-divider__line" />
            </div>

            <div className="auth-oauth-row">
              <button type="button" className="auth-oauth-btn">
                <span className="auth-oauth-btn__icon">G</span>
                Google
              </button>
              <button type="button" className="auth-oauth-btn">
                <span className="auth-oauth-btn__icon">M</span>
                Microsoft
              </button>
            </div>
          </form>

          <p className="auth-switch">
            ¿No tienes una cuenta?{" "}
            <button
              type="button"
              className="auth-switch__link"
              onClick={onNavigateToRegister}
            >
              Crear cuenta
            </button>
          </p>
        </div>
      </div>
    </div>
  );

}
