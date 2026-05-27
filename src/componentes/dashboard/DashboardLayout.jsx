import { NavLink, Outlet } from "react-router-dom"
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
]

export default function DashboardLayout() {
  return (
    <div className="dash-shell">
      <aside className="dash-sidebar">
        <div className="dash-sidebar__header">
          <span className="dash-sidebar__logo">⚙</span>
          <span className="dash-sidebar__brand">Health Clinic</span>
        </div>
        <nav className="dash-sidebar__nav">
          {menu.map((item) => (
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
          <NavLink to="/login" className="dash-sidebar__link dash-sidebar__link--logout">
            <span className="dash-sidebar__link-icon">
              <img src="/logout.svg" alt="Cerrar sesión" />
            </span>
            Cerrar sesión
          </NavLink>
        </div>
      </aside>
      <main className="dash-main">
        <Outlet />
      </main>
    </div>
  )
}
