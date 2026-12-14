import { useState } from 'react'
import './components/ProductoCard.css'
import './pages/Bienvenida.css'
import './App.css'
import './pages/Inicio.css'
import './components/Navbar.css'
import Navbar from './components/Navbar'
import Inicio from './pages/Inicio'
import Bienvenida from './pages/Bienvenida'
import Admin from './admin/Admin'
import Login from './pages/Login'

function App() {
    const esAdmin = new URLSearchParams(window.location.search).get('admin') === 'true'
    console.log('¿Es administrador?', esAdmin)
    console.log('Parámetros:', window.location.search)

    const [empezo, setEmpezo] = useState(false)
    const [carrito, setCarrito] = useState([])
    const [mostrarCarrito, setMostrarCarrito] = useState(false)
    const [autenticado, setAutenticado] = useState(false)
    return (
        <>
            {esAdmin ? (
                autenticado ? (
                <Admin />
                ) : (
                    <Login accesoExitoso={() => setAutenticado(true)} />
                )
            ) : !empezo ? (
                <Bienvenida
                    comenzar={() => setEmpezo(true)}
                />
            ) : (
                <>
                    <Navbar
                        abrirCarrito={() => {
                            setMostrarCarrito(!mostrarCarrito)
                        }}
                        volverBienvenida={() => {
                            setMostrarCarrito(false)
                            setEmpezo(false)
                        }}
                    />
                    <Inicio
                        carrito={carrito}
                        setCarrito={setCarrito}
                        mostrarCarrito={mostrarCarrito}
                        abrirCarrito={() => setMostrarCarrito(!mostrarCarrito)}
                    />
                </>
            )}
        </>
    )
}
export default App