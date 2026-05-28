import { createContext, useContext, useState } from "react"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("usuario")
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem("token") || null)

  const isAuthenticated = !!token && !!user

  const login = async (nombre_usuario, password) => {
    const response = await fetch(
      "https://tworkplate-api.onrender.com/api/auth/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre_usuario, password }),
      }
    )
    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.message || "Credenciales inválidas")
    }
    console.log(data.usuario)
    localStorage.setItem("token", data.access_token)
    localStorage.setItem("usuario", JSON.stringify(data.usuario))
    setToken(data.access_token)
    setUser(data.usuario)
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("usuario")
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider")
  return ctx
}
