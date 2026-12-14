import { useState,useEffect } from 'react'
import TipoEntrega from './TipoEntrega'
import ProductoCard from '../components/ProductoCard'
import PersonalizarPedido from '../components/PersonalizarPedido'
import Carrito from '../components/Carrito'
import copacabana from '../assets/copacabana.jpg'
import trucha from '../assets/trucha.jpg'
import pejerrey from '../assets/pejerey.jpg'
import sabalo from '../assets/sabalo.jpg'
import PagoQR from './PagoQR'

function Inicio({ carrito, setCarrito, mostrarCarrito, abrirCarrito }) {
    const [productoSeleccionado, setProductoSeleccionado] = useState(null)
    const [productos, setProductos] = useState([])
    const [cargandoProductos, setCargandoProductos] = useState(true)
    const [errorProductos, setErrorProductos] = useState('')
    const [mostrarTipoEntrega, setMostrarTipoEntrega] = useState(false)
    const [tipoEntrega, setTipoEntrega] = useState('')
    const [mostrarPago, setMostrarPago] = useState(false)
    const cantidadPlatos = carrito.reduce(
        (total, pedido) => total + (pedido.cantidad || 1),
        0
    )
    const totalCarrito = carrito.reduce(
        (total, pedido) => total + pedido.precio * (pedido.cantidad || 1),
        0
    )
    if (mostrarPago) {
        return (
            <PagoQR
                total={totalCarrito}
                carrito={carrito}
                tipoEntrega={tipoEntrega}
                volver={() => setMostrarPago(false)}
            />
        )
    }
    if (mostrarTipoEntrega) {
        return (
            <TipoEntrega
                seleccionar={(tipo) => {
                    setTipoEntrega(tipo)
                    setMostrarTipoEntrega(false)
                    setMostrarPago(true)
                }}
                volver={() => setMostrarTipoEntrega(false)}
            />
        )
    }
    useEffect(() => {
    const cargarProductos = async () => {
        try {
            const respuesta = await fetch('http://localhost:3001/productos')

            if (!respuesta.ok) {
                throw new Error('No se pudieron cargar los platos')
            }

            const datos = await respuesta.json()
            setProductos(datos)

        } catch (error) {
            setErrorProductos(error.message)
        } finally {
            setCargandoProductos(false)
        }
    }

    cargarProductos()
}, [])
    return (
        <main>
            {carrito.length > 0 && !productoSeleccionado && (
                <button
                    className="barra-pedido"
                    onClick={abrirCarrito}
                >
                    <span>
                        🛒 {cantidadPlatos} plato{cantidadPlatos !== 1 ? 's' : ''}
                    </span>

                    <span>
                        Bs. {totalCarrito}
                    </span>

                    <strong>
                        VER PEDIDO →
                    </strong>
                </button>
            )}
            
            <section className="platos" id="menu">

                <p className="etiqueta">
                    LO MÁS PEDIDO
                </p>

                <h2 className="etiqueta">
                    Nuestros platos
                </h2>

                <div className="productos">
                    {cargandoProductos && <p>Cargando platos...</p>}

                    {errorProductos && <p>{errorProductos}</p>}

                    {!cargandoProductos && !errorProductos && productos.map((producto) => (

                        <ProductoCard
                            key={producto.id}
                            id={producto.id}
                            nombre={producto.nombre}
                            descripcion={producto.descripcion}
                            precio={Number(producto.precio)}
                            imagen={
                                producto.imagen
                                    ? producto.imagen.startsWith('/uploads')
                                        ? `http://localhost:3001${producto.imagen}`
                                        : producto.imagen
                                    : copacabana
                            }
                            pedir={setProductoSeleccionado}
                        />

                    ))}

                </div>

            </section>

            {productoSeleccionado && (
                <PersonalizarPedido
                    producto={productoSeleccionado}
                    cerrar={() => setProductoSeleccionado(null)}
                    agregar={(pedido) => {
                        setCarrito((carritoActual) => [...carritoActual,{ ...pedido,cantidad: 1 }])
                    }}
                />
            )}

            {mostrarCarrito && (
               <Carrito
                carrito={carrito}
                    setCarrito={setCarrito}
                cerrarCarrito={() => abrirCarrito()}
                continuarPedido={() => {
                abrirCarrito()
                setMostrarTipoEntrega(true)}}
            />
        )}
        </main>
    )
}
export default Inicio
