import { Navigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"

export default function RoleGuard({ children, allowedRoles }) {
  const { user } = useAuth()
  if (!allowedRoles.includes(user?.rol)) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}
