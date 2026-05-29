import { useState, useMemo } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import "./DashboardLayout.css"


const menu = [
  { to: "/dashboard", label: "Principal", icon: "/home_health.svg" },
  { to: "/dashboard/personal", label: "Personal", icon: "/personal.svg" },
  { to: "/dashboard/medicos", label: "Médicos", icon: "⚕" },
  { to: "/dashboard/especialidades", label: "Especialidades", icon: "/especialidades.svg" },
  { to: "/dashboard/pacientes", label: "Pacientes", icon: "/patient_list.svg" },
  { to: "/dashboard/servicios", label: "Servicios", icon: "/servicios.svg" },
  { to: "/dashboard/citas", label: "Citas", icon: "/citas.svg" },
  { to: "/dashboard/consultas", label: "Historial Médico", icon: "/medical_history.svg" },
  { to: "/dashboard/pagos", label: "Pagos", icon: "/pagos.svg" },
  { to: "/dashboard/usuarios", label: "Usuarios", icon: "/usuarios.svg", adminOnly: true },
]

const menuPorRol = {
  Medico: [
    "/dashboard",
    "/dashboard/citas",
    "/dashboard/consultas",
    "/dashboard/pagos",
  ],
  Recepcionista: [
    "/dashboard/servicios",
    "/dashboard/citas",
    "/dashboard/consultas",
    "/dashboard/pagos",
    "/dashboard/pacientes",
    "/dashboard/especialidades",
  ],
}

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(true)
  const [confirmLogout, setConfirmLogout] = useState(false)

  const filteredMenu = useMemo(() => {
    const allowed = menuPorRol[user?.rol]
    let items = menu
    if (allowed) {
      items = menu.filter((item) => allowed.includes(item.to))
    }
    if (user?.rol !== "Admin") {
      items = items.filter((item) => !item.adminOnly)
    }
    return items
  }, [user?.rol])

  const executeLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <div className="dash-shell">
      <aside className={`dash-sidebar${open ? "" : " dash-sidebar--closed"}`}>
        <div className="dash-sidebar__header">
          <span className="dash-sidebar__logo">⚙</span>
          <span className="dash-sidebar__brand">TWorkplate Clinic</span>
          <button
            className="dash-sidebar__toggle"
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú"
          >
            ✕
          </button>
        </div>
        <nav className="dash-sidebar__nav">
          {filteredMenu.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/dashboard"}
              className={({ isActive }) =>
                `dash-sidebar__link${isActive ? " dash-sidebar__link--active" : ""}`
              }
            >
              <span className="dash-sidebar__link-icon">
                {item.icon.startsWith("/") ? (
                  <img src={item.icon} alt={item.label} />
                ) : (
                  item.icon
                )}
              </span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="dash-sidebar__footer">
          <NavLink
            to="/login"
            onClick={(e) => {
              e.preventDefault()
              setConfirmLogout(true)
            }}
            className="dash-sidebar__link dash-sidebar__link--logout"
          >
            <span className="dash-sidebar__link-icon">
              <img src="/logout.svg" alt="Cerrar sesión" />
            </span>
            Cerrar sesión
          </NavLink>
        </div>
      </aside>
      <main className="dash-main">
        {!open && (
          <button
            className="dash-open-btn"
            onClick={() => setOpen(true)}
            aria-label="Abrir menú"
          >
            ☰
          </button>
        )}
        <Outlet />
      </main>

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
