import { useEffect, useState ,useRef } from 'react'
import './Admin.css'

function Admin() {
    const [pedidos, setPedidos] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [productos, setProductos] = useState([])
    const [cargandoProductos, setCargandoProductos] = useState(false)
    const [errorProductos, setErrorProductos] = useState('')
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [productoEditando, setProductoEditando] = useState(null)
    const formularioRef = useRef(null)

    const [formulario, setFormulario] = useState({
        nombre: '',
        descripcion: '',
        precio: '',
        imagen: ''
    })


    const cargarPedidos = async () => {
        try {
            const token = localStorage.getItem('token')

            const respuesta = await fetch('http://localhost:3001/admin/pedidos', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (!respuesta.ok) {
                throw new Error('No se pudieron cargar los pedidos')
            }

            const datos = await respuesta.json()
            setPedidos(datos)

        } catch (error) {
            setError(error.message)
        } finally {
            setCargando(false)
        }
    }

    const cargarProductos = async () => {
        try {
            setCargandoProductos(true)
            setErrorProductos('')

            const token = localStorage.getItem('token')

            const respuesta = await fetch(
                'http://localhost:3001/productos/admin/todos',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (!respuesta.ok) {
                throw new Error('No se pudieron cargar los productos')
            }

            const datos = await respuesta.json()
            setProductos(datos)

        } catch (error) {
            setErrorProductos(error.message)
        } finally {
            setCargandoProductos(false)
        }
    }
    const guardarProducto = async (e) => {
    e.preventDefault()

    if (!formulario.nombre.trim()) {
        setErrorProductos('El nombre del plato es obligatorio')
        return
    }

    if (!formulario.precio || Number(formulario.precio) <= 0) {
        setErrorProductos('Ingresa un precio válido')
        return
    }

    try {
        const token = localStorage.getItem('token')

        const datosFormulario = new FormData()

        datosFormulario.append('nombre', formulario.nombre.trim())
        datosFormulario.append('descripcion', formulario.descripcion)
        datosFormulario.append('precio', formulario.precio)

        if (formulario.imagen) {
            datosFormulario.append('imagen', formulario.imagen)
        }

        const respuesta = await fetch(
            productoEditando
                ? `http://localhost:3001/productos/${productoEditando.id}`
                : 'http://localhost:3001/productos',
            {
                method: productoEditando ? 'PUT' : 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: datosFormulario
            }
        )

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo registrar el plato')
        }

        alert('¡Plato registrado correctamente!')

        setFormulario({
            nombre: '',
            descripcion: '',
            precio: '',
            imagen: ''
        })

        setMostrarFormulario(false)
        setProductoEditando(null)
        setErrorProductos('')

        await cargarProductos()

    } catch (error) {
        setErrorProductos(error.message)
    }
}

const editarProducto = (producto) => {
    // Si presionamos Editar del mismo plato, cerramos el formulario
    if (productoEditando?.id === producto.id && mostrarFormulario) {
        setMostrarFormulario(false)
        setProductoEditando(null)
        setFormulario({
            nombre: '',
            descripcion: '',
            precio: '',
            imagen: ''
        })
        return
    }

    // Si es otro plato, cargamos sus datos
    setProductoEditando(producto)
    setFormulario({
        nombre: producto.nombre,
        descripcion: producto.descripcion || '',
        precio: producto.precio,
        imagen: null
    })
    setMostrarFormulario(true)
}
const desactivarProducto = async (producto) => {
    const confirmar = window.confirm(
        `¿Estás seguro de desactivar ${producto.nombre}?`
    )

    if (!confirmar) return

    try {
        const respuesta = await fetch(
            `http://localhost:3001/productos/${producto.id}`,
            {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            }
        )

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            alert(datos.mensaje || 'No se pudo desactivar el plato')
            return
        }

        alert('¡Plato desactivado correctamente!')
        await cargarProductos()

    } catch (error) {
        console.error(error)
        alert('Error al conectar con el servidor')
    }
}
const activarProducto = async (producto) => {
    const confirmar = window.confirm(
        `¿Deseas volver a activar ${producto.nombre}?`
    )

    if (!confirmar) return

    try {
        const respuesta = await fetch(
            `http://localhost:3001/productos/${producto.id}/activar`,
            {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            }
        )

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            alert(datos.mensaje || 'No se pudo activar el plato')
            return
        }

        alert('¡Plato activado correctamente!')
        await cargarProductos()

    } catch (error) {
        console.error(error)
        alert('Error al conectar con el servidor')
    }
}
const eliminarDefinitivamente = async (producto) => {
    const confirmar = window.confirm(
        `¿Eliminar DEFINITIVAMENTE ${producto.nombre}? Esta acción no se puede deshacer.`
    )

    if (!confirmar) return

    try {
        const respuesta = await fetch(
            `http://localhost:3001/productos/${producto.id}/definitivo`,
            {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            }
        )

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            alert(datos.mensaje || 'No se pudo eliminar el plato')
            return
        }

        alert('¡Plato eliminado definitivamente!')
        await cargarProductos()

    } catch (error) {
        console.error(error)
        alert('Error al conectar con el servidor')
    }
}
    useEffect(() => {
        
        cargarPedidos()
        cargarProductos()

        const intervalo = setInterval(() => {
            cargarPedidos()
        }, 5000)

        return () => clearInterval(intervalo)
        }, [])
    useEffect(() => {
        if (mostrarFormulario && productoEditando) {
            formularioRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            })
        }
    }, [mostrarFormulario, productoEditando])

    return (
        <div className="admin">
            <h1>Panel administrativo</h1>
            <h2>Pedidos recibidos</h2>

            {cargando && <p>Cargando pedidos...</p>}

            {error && <p>{error}</p>}

            {!cargando && !error && pedidos.length === 0 && (
                <p>No hay pedidos pendientes.</p>
            )}

            {pedidos.map((pedido) => (
                <div key={pedido.id} className="pedido-card">

                    <h2>{pedido.numero_pedido}</h2>

                    <p>
                        <strong>Entrega:</strong> {pedido.tipo_entrega}
                    </p>

                    <h3>Productos:</h3>

                    {pedido.detalles.map((detalle) => (
                        <div key={detalle.id}>
                            <p>
                                {detalle.cantidad} x {detalle.nombre_producto}
                            </p>

                            <p>
                                Personalización: {
                                    Object.entries(detalle.recado || {})
                                        .filter(([_, valor]) => valor)
                                        .map(([nombre]) => nombre)
                                        .join(', ') || 'Sin personalización'
                                }
                            </p>
                        </div>
                    ))}

                    <p>
                        <strong>Total:</strong> Bs {pedido.total}
                    </p>

                    <div className={`estado-pago ${pedido.pagos?.[0]?.estado || 'SIN_REGISTRAR'}`}>
                        <strong>Estado:</strong>{' '}
                        {pedido.pagos?.[0]?.estado || 'SIN REGISTRAR'}  
                    </div>
                    <p>
                        <strong>Método de pago:</strong>{' '}
                        {pedido.pagos?.[0]?.metodo || 'No registrado'}
                    </p>
                    {pedido.pagos?.[0] && (
                        (
                            pedido.pagos[0].estado === 'POR_VERIFICAR' ||
                            (pedido.pagos[0].metodo === 'EFECTIVO' &&
                            pedido.pagos[0].estado === 'PENDIENTE')
                        ) && (
                            <button
                                onClick={async () => {
                                    const pago = pedido.pagos[0]

                                    const confirmar = window.confirm(
                                        `¿Confirmas que recibiste el pago del pedido ${pedido.numero_pedido}?`
                                    )

                                    if (!confirmar) return

                                    try {
                                        const token = localStorage.getItem('token')

                                        const respuesta = await fetch(
                                            `http://localhost:3001/pagos/${pago.id}/confirmar`,
                                            { method: 'PUT' ,
                                                headers: {
                                                    Authorization: `Bearer ${token}`
                                                }}
                                        )

                                        if (respuesta.ok) {
                                            alert('¡Pago confirmado correctamente!')
                                            cargarPedidos()
                                        } else {
                                            alert('No se pudo confirmar el pago')
                                        }
                                    } catch (error) {
                                        alert('Error de conexión con el servidor')
                                    }
                                }}
                            >
                                CONFIRMAR PAGO
                            </button>
                        )
                    )}
                   {pedido.pagos?.[0]?.estado === 'CONFIRMADO' && (
                        <button
                            className="btn-confirmar-pago"
                            onClick={async () => {
                                const confirmar = window.confirm(
                                    `¿Confirmas que el pedido ${pedido.numero_pedido} fue entregado?`
                                )

                                if (!confirmar) return

                                try {
                                    const token = localStorage.getItem('token')

                                    const respuesta = await fetch(
                                        `http://localhost:3001/pedidos/${pedido.numero_pedido}/entregar`,
                                        { method: 'PUT' ,
                                                headers: {
                                                    Authorization: `Bearer ${token}`
                                                }
                                        }
                                    )
                                    if (respuesta.ok) {
                                        alert('¡Pedido entregado correctamente!')
                                        cargarPedidos()
                                    } else {
                                        alert('No se pudo entregar el pedido')
                                    }
                                } catch (error) {
                                    alert('Error de conexión con el servidor')
                                }
                            }}
                        >
                            MARCAR COMO ENTREGADO
                        </button>
                    )}

                </div>
            ))}
                        <section className="gestion-productos">
                        <h2>Gestión de platos</h2>
                        <button onClick={() => {
                            setMostrarFormulario(!mostrarFormulario)
                            setProductoEditando(null)
                            setFormulario({
                                nombre: '',
                                descripcion: '',
                                precio: '',
                                imagen: ''
                            })
                        }}>
                            ➕ Nuevo plato
                        </button>

                        {mostrarFormulario && (
                            <>
                            <p style={{ color: 'red', fontSize: '20px' }}>
                                ¡EL FORMULARIO SE ESTÁ ABRIENDO!
                            </p>
                            <form ref={formularioRef} onSubmit={guardarProducto}>
                                <h3>{productoEditando ? 'Editar plato' : 'Registrar nuevo plato'}</h3>

                                <input
                                    type="text"
                                    placeholder="Nombre del plato"
                                    value={formulario.nombre}
                                    onChange={(e) => setFormulario({
                                        ...formulario,
                                        nombre: e.target.value
                                    })}
                                />

                                <textarea
                                    placeholder="Descripción del plato"
                                    value={formulario.descripcion}
                                    onChange={(e) => setFormulario({
                                        ...formulario,
                                        descripcion: e.target.value
                                    })}
                                />

                                <input
                                    type="number"
                                    placeholder="Precio en Bs."
                                    value={formulario.precio}
                                    onChange={(e) => setFormulario({
                                        ...formulario,
                                        precio: e.target.value
                                    })}
                                />

                                <label>Fotografía del plato:</label>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => setFormulario({
                                        ...formulario,
                                        imagen: e.target.files[0] || null
                                    })}
                                />

                                <button type="submit">
                                    💾 Guardar plato
                                </button>
                            </form>
                             </>
                        )}

                {cargandoProductos && (
                    <p>Cargando productos...</p>
                )}

                {errorProductos && (
                    <p>{errorProductos}</p>
                )}

                {!cargandoProductos && !errorProductos && (
                    productos.length === 0 ? (
                        <p>No hay productos registrados.</p>
                    ) : (
                        <div className="productos-admin-grid">
                            {productos.map((producto) => (
                            <div key={producto.id} className="producto-card-admin">

                                <div className="producto-imagen-admin">
                                    <img
                                        src={
                                            producto.imagen?.startsWith('/uploads/')
                                                ? `http://localhost:3001${producto.imagen}`
                                                : producto.imagen || ''
                                        }
                                        alt={producto.nombre}
                                    />
                                </div>

                                <div className="producto-info-admin">

                                    <h3>{producto.nombre}</h3>

                                    <p>{producto.descripcion}</p>

                                    <div className="producto-abajo-admin">
                                        <strong>Bs. {producto.precio}</strong>

                                        <span className={producto.activo ? 'activo' : 'desactivado'}>
                                            {producto.activo ? 'ACTIVO' : 'DESACTIVADO'}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => editarProducto(producto)}
                                    >
                                        ✏️ Editar
                                    </button>
                                    {producto.activo && (
                                        <button
                                            type="button"
                                            onClick={() => desactivarProducto(producto)}
                                        >
                                            🚫 Desactivar
                                        </button>
                                    )}
                                    {!producto.activo && (
                                        <button
                                            type="button"
                                            onClick={() => activarProducto(producto)}
                                        >
                                            ✅ Activar
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className="btn-eliminar-definitivo"
                                        onClick={() => eliminarDefinitivamente(producto)}
                                    >
                                        🗑️ Eliminar definitivamente
                                    </button>

                                </div>
                            </div>
                            
                        ))}
                    </div>
                    )
                )}
            </section>
        </div>
    )
}

export default Admin