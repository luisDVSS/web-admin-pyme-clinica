import "./registro.css"

import { useState } from "react"
export default function Registro() {
    const [correo, setCorreo] = useState("");
    const [contra, setContra] = useState("");
    const [nombre, setNombre] = useState("");
    const [apellido1, setAppellido1] = useState("");
    const [apellido2, setAppellido2] = useState("");

    const handlesubmit = async (e) => {

    }
    return (
        <>
            <div className="registro-container">
                <div className="registro-left">
                    <h1>Registro </h1>
                    <p>En este modulo puedes registrar tu cuenta dentro de nuestro sitio web!</p>
                </div>

                <div className="registro-main-right">
                    <div className="container-formulario">
                        <h3>ingresa tus datos</h3>
                        <form onSubmit={handlesubmit} id="form-registro">

                            <input type="text" placeholder="Nombre" onChange={(e) => setNombre(e.target.value)}></input>
                            <input type="text" placeholder="Apellido" onChange={(e) => setAppellido1(e.target.value)}></input>
                            <input type="text" placeholder="Apellido 2 (opcional)" onChange={(e) => setApellido2(e.target.value)}></input>
                            <input type="email" placeholder="Correo electronico" onChange={(e) => setCorreo(e.target.value)}></input>
                            <input type="password" placeholder="Contraseña" onChange={(e) => setContra(e.target.value)}></input>
                            <button type="submit">Registrarme</button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    )
}