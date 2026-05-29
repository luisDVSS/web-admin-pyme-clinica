import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext"
import Login from "./componentes/login/login"
import Registro from "./componentes/registro/registro"
import Recuperar from "./componentes/olvidecontra/forgottenpswd"
import DashboardLayout from "./componentes/dashboard/DashboardLayout"
import DashboardHome from "./componentes/dashboard-home/DashboardHome"
import Personal from "./componentes/personal/Personal"
import Medicos from "./componentes/medicos/Medicos"
import Especialidades from "./componentes/especialidades/Especialidades"
import Pacientes from "./componentes/pacientes/Pacientes"
import Servicios from "./componentes/servicios/Servicios"
import Citas from "./componentes/citas/Citas"
import Consultas from "./componentes/consultas/Consultas"
import Pagos from "./componentes/pagos/Pagos"
import Usuarios from "./componentes/usuarios/Usuarios"
import Landing from "./componentes/landing/Landing"
import MisCitas from "./componentes/mis-citas/MisCitas"
import ProtectedRoute from "./componentes/auth/ProtectedRoute"
import RoleGuard from "./componentes/auth/RoleGuard"

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<RoleGuard allowedRoles={["Admin", "Medico"]}><DashboardHome /></RoleGuard>} />
            <Route path="personal" element={<RoleGuard allowedRoles={["Admin"]}><Personal /></RoleGuard>} />
            <Route path="medicos" element={<RoleGuard allowedRoles={["Admin"]}><Medicos /></RoleGuard>} />
            <Route path="especialidades" element={<RoleGuard allowedRoles={["Admin", "Recepcionista"]}><Especialidades /></RoleGuard>} />
            <Route path="pacientes" element={<RoleGuard allowedRoles={["Admin", "Recepcionista"]}><Pacientes /></RoleGuard>} />
            <Route path="servicios" element={<RoleGuard allowedRoles={["Admin", "Recepcionista"]}><Servicios /></RoleGuard>} />
            <Route path="citas" element={<RoleGuard allowedRoles={["Admin", "Recepcionista", "Medico"]}><Citas /></RoleGuard>} />
            <Route path="consultas" element={<RoleGuard allowedRoles={["Admin", "Recepcionista", "Medico"]}><Consultas /></RoleGuard>} />
            <Route path="pagos" element={<RoleGuard allowedRoles={["Admin", "Recepcionista", "Medico"]}><Pagos /></RoleGuard>} />
            <Route path="usuarios" element={<RoleGuard allowedRoles={["Admin"]}><Usuarios /></RoleGuard>} />
          </Route>
          <Route path="/mis-citas" element={<MisCitas />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
)
