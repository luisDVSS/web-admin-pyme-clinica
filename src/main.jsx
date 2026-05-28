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
import Landing from "./componentes/landing/Landing"
import ProtectedRoute from "./componentes/auth/ProtectedRoute"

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
            <Route index element={<DashboardHome />} />
            <Route path="personal" element={<Personal />} />
            <Route path="medicos" element={<Medicos />} />
            <Route path="especialidades" element={<Especialidades />} />
            <Route path="pacientes" element={<Pacientes />} />
            <Route path="servicios" element={<Servicios />} />
            <Route path="citas" element={<Citas />} />
            <Route path="consultas" element={<Consultas />} />
            <Route path="pagos" element={<Pagos />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
)
