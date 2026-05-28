import { useState, useEffect } from "react"
import "../module-common.css"
import "./Consultas.css"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import Toast from "../toast/Toast"

const API = "https://tworkplate-api.onrender.com/api/consultas"
const API_CITAS = "https://tworkplate-api.onrender.com/api/citas"
const API_PAC = "https://tworkplate-api.onrender.com/api/pacientes"

const initialForm = {
  id_cita: "",
  sintomas: "",
  diagnostico: "",
  tratamiento: "",
  receta_medica: "",
}

export default function Consultas() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalMode, setModalMode] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [toast, setToast] = useState({ message: "", type: "success" })
  const [citas, setCitas] = useState([])
  const [pacientes, setPacientes] = useState([])
  const [filtroPaciente, setFiltroPaciente] = useState("")

  const token = localStorage.getItem("token")

  const buildUrl = () => {
    if (filtroPaciente) return `${API}?id_paciente=${filtroPaciente}`
    return API
  }

  const fetchItems = async () => {
    setLoading(true)
    try {
      const res = await fetch(buildUrl(), {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setItems(data.data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  const fetchAux = async () => {
    try {
      const [pacRes, citRes] = await Promise.all([
        fetch(API_PAC, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(API_CITAS, { headers: { Authorization: `Bearer ${token}` } }),
      ])
      const pacData = await pacRes.json()
      const citData = await citRes.json()
      if (pacData.success) setPacientes(pacData.data)
      if (citData.success) setCitas(citData.data)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetchItems()
    fetchAux()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const openCreateModal = async () => {
    setForm(initialForm)
    setEditingId(null)
    setError("")
    setModalMode("create")
    await fetchAux()
  }

  const openViewModal = async (id) => {
    setError("")
    setSaving(true)
    setModalMode("view")
    setForm(initialForm)
    try {
      const res = await fetch(`${API}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al obtener consulta")
      const c = data.data || data
      setForm({
        id_cita: c.id_cita || "",
        sintomas: c.sintomas || "",
        diagnostico: c.diagnostico || "",
        tratamiento: c.tratamiento || "",
        receta_medica: c.receta_medica || "",
      })
      setEditingId(id)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const openEditModal = async (id) => {
    setError("")
    setSaving(true)
    setModalMode("edit")
    setForm(initialForm)
    try {
      const res = await fetch(`${API}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al obtener consulta")
      const c = data.data || data
      setForm({
        id_cita: c.id_cita || "",
        sintomas: c.sintomas || "",
        diagnostico: c.diagnostico || "",
        tratamiento: c.tratamiento || "",
        receta_medica: c.receta_medica || "",
      })
      setEditingId(id)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const closeModal = () => {
    setModalMode(null)
    setEditingId(null)
    setForm(initialForm)
    setError("")
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_cita: Number(form.id_cita),
          sintomas: form.sintomas,
          diagnostico: form.diagnostico,
          tratamiento: form.tratamiento,
          receta_medica: form.receta_medica,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al crear consulta")
      closeModal()
      setToast({ message: "Consulta creada exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      const res = await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sintomas: form.sintomas,
          diagnostico: form.diagnostico,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al actualizar consulta")
      closeModal()
      setToast({ message: "Consulta actualizada exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (id) => {
    setConfirmDelete(id)
  }

  const executeDelete = async () => {
    const id = confirmDelete
    setConfirmDelete(null)
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al eliminar consulta")
      setToast({ message: "Consulta eliminada exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setToast({ message: err.message, type: "error" })
    }
  }

  const formatFecha = (fh) => {
    if (!fh) return "—"
    const d = new Date(fh)
    if (isNaN(d.getTime())) return fh
    return d.toLocaleDateString("es-MX", {
      year: "numeric", month: "short", day: "numeric",
    })
  }

  return (
    <div className="module-page">
      <div className="module-header">
        <div className="header-description">
          <h1>Historial Médico</h1>
          <p>Registro de consultas y diagnósticos clínicos</p>
        </div>
        <button className="module-btn module-btn--primary" onClick={openCreateModal}>
          + Nueva consulta
        </button>
      </div>

      <div className="filter-bar">
        <select value={filtroPaciente} onChange={(e) => setFiltroPaciente(e.target.value)}>
          <option value="">Todos los pacientes</option>
          {pacientes.map((p) => (
            <option key={p.id_paciente} value={p.id_paciente}>
              {p.nombre} {p.apellidos}
            </option>
          ))}
        </select>
        <button className="module-btn module-btn--primary" onClick={fetchItems}>Filtrar</button>
        <button className="module-btn module-btn--outline" onClick={() => {
          setFiltroPaciente("")
          fetchItems()
        }}>Limpiar</button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Fecha</th>
              <th>Paciente</th>
              <th>Médico</th>
              <th>Síntomas</th>
              <th>Diagnóstico</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>Cargando...</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>No hay consultas registradas</td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c.id_consulta}>
                  <td>{c.id_consulta}</td>
                  <td>{formatFecha(c.fecha_consulta || c.created_at)}</td>
                  <td>{c.paciente}</td>
                  <td>{c.medico}</td>
                  <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.sintomas}</td>
                  <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.diagnostico}</td>
                  <td>
                    <div className="module-actions">
                      <button
                        className="module-btn module-btn--sm module-btn--outline"
                        onClick={() => openViewModal(c.id_consulta)}
                      >
                        Ver
                      </button>
                      <button
                        className="module-btn module-btn--sm module-btn--warning"
                        onClick={() => openEditModal(c.id_consulta)}
                      >
                        Editar
                      </button>
                      <button
                        className="module-btn module-btn--sm module-btn--danger"
                        onClick={() => handleDelete(c.id_consulta)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalMode === "create" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nueva consulta</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleCreate}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Cita</label>
                  <select name="id_cita" value={form.id_cita} onChange={handleChange} required>
                    <option value="">Seleccionar cita</option>
                    {citas
                      .filter((c) => c.estado !== "Cancelada" && c.estado !== "Completada")
                      .map((c) => (
                        <option key={c.id_cita} value={c.id_cita}>
                          #{c.id_cita} — {c.paciente} — {c.fecha_hora?.split("T")[0] || ""}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Síntomas</label>
                  <textarea name="sintomas" value={form.sintomas} onChange={handleChange} rows={3} required />
                </div>
                <div className="form-group">
                  <label>Diagnóstico</label>
                  <textarea name="diagnostico" value={form.diagnostico} onChange={handleChange} rows={3} required />
                </div>
                <div className="form-group">
                  <label>Tratamiento</label>
                  <textarea name="tratamiento" value={form.tratamiento} onChange={handleChange} rows={3} />
                </div>
                <div className="form-group">
                  <label>Receta médica</label>
                  <textarea name="receta_medica" value={form.receta_medica} onChange={handleChange} rows={3} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="module-btn module-btn--outline" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="module-btn module-btn--primary" disabled={saving}>
                  {saving ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalMode === "view" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalle de consulta #{editingId || ""}</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            {error && <div className="modal-error">{error}</div>}
            {saving ? (
              <div className="modal-body" style={{ textAlign: "center", padding: "2rem" }}>
                Cargando...
              </div>
            ) : (
              <div className="modal-body">
                <div className="detalle-grid">
                  <div className="detalle-item">
                    <span className="detalle-label">Síntomas</span>
                    <p className="detalle-value">{form.sintomas || "—"}</p>
                  </div>
                  <div className="detalle-item">
                    <span className="detalle-label">Diagnóstico</span>
                    <p className="detalle-value">{form.diagnostico || "—"}</p>
                  </div>
                  <div className="detalle-item">
                    <span className="detalle-label">Tratamiento</span>
                    <p className="detalle-value">{form.tratamiento || "—"}</p>
                  </div>
                  <div className="detalle-item">
                    <span className="detalle-label">Receta médica</span>
                    <p className="detalle-value">{form.receta_medica || "—"}</p>
                  </div>
                </div>
              </div>
            )}
            <div className="modal-footer">
              <button type="button" className="module-btn module-btn--outline" onClick={closeModal}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {modalMode === "edit" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar consulta #{editingId || ""}</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            {error && <div className="modal-error">{error}</div>}
            {saving ? (
              <div className="modal-body" style={{ textAlign: "center", padding: "2rem" }}>
                Cargando...
              </div>
            ) : (
              <form onSubmit={handleEdit}>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Síntomas</label>
                    <textarea name="sintomas" value={form.sintomas} onChange={handleChange} rows={3} required />
                  </div>
                  <div className="form-group">
                    <label>Diagnóstico</label>
                    <textarea name="diagnostico" value={form.diagnostico} onChange={handleChange} rows={3} required />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="module-btn module-btn--outline" onClick={closeModal}>Cancelar</button>
                  <button type="submit" className="module-btn module-btn--primary" disabled={saving}>
                    {saving ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmDelete !== null}
        title="Eliminar consulta"
        message="¿Estás seguro de eliminar esta consulta? Esta acción es permanente."
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        danger
        onConfirm={executeDelete}
        onCancel={() => setConfirmDelete(null)}
      />
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  )
}
