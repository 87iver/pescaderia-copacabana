import { useState } from 'react'
import './PagoQR.css'
import qrCopacabana from '../assets/qr-copacabana.jpeg'

function PagoQR({ total, carrito, tipoEntrega, volver }) {
    const [cargando, setCargando] = useState(false)
    const [error, setError] = useState('')
    const [pedido, setPedido] = useState(null)
    const [pago, setPago] = useState(null)
    const [avisoEnviado, setAvisoEnviado] = useState(false)

    const crearPedido = async () => {
        try {
            setCargando(true)
            setError('')

            const respuestaPedido = await fetch('http://localhost:3001/pedidos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tipo_entrega: tipoEntrega,
                    productos: carrito.map(producto => ({
                        producto_id: producto.id,
                        cantidad: producto.cantidad || 1,
                        recado: producto.recado
                    }))
                })
            })

            const datosPedido = await respuestaPedido.json()

            if (!respuestaPedido.ok) {
                throw new Error(datosPedido.mensaje || 'No se pudo crear el pedido')
            }

            const respuestaPago = await fetch('http://localhost:3001/pagos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    pedido_id: datosPedido.pedido.id,
                    metodo: 'QR'
                })
            })

            const datosPago = await respuestaPago.json()

            if (!respuestaPago.ok) {
                throw new Error(datosPago.mensaje || 'No se pudo registrar el pago')
            }

            setPedido(datosPedido.pedido)
            setPago(datosPago.pago)
        } catch (error) {
            setError(error.message)
        } finally {
            setCargando(false)
        }
    }

    const avisarPago = async () => {
        try {
            setCargando(true)
            setError('')

            const respuesta = await fetch(
                `http://localhost:3001/pagos/${pago.id}/avisar`,
                { method: 'PUT' }
            )

            const datos = await respuesta.json()

            if (!respuesta.ok) {
                throw new Error(datos.mensaje || 'No se pudo enviar el aviso')
            }

            setAvisoEnviado(true)
        } catch (error) {
            setError(error.message)
        } finally {
            setCargando(false)
        }
    }

    return (
        <section className="pago-qr">
            <h2>💳 Realiza tu pago</h2>

            {!pedido ? (
                <>
                    <p>Revisa tu pedido antes de confirmarlo.</p>

                    <h3>Total a pagar</h3>
                    <strong>Bs. {total}</strong>

                    <h3>🛒 Tu pedido</h3>
                    <div className="resumen-pedido">
                        {carrito.map((producto, index) => (
                            <p key={index}>
                                🐟 {producto.nombre} x {producto.cantidad || 1}
                            </p>
                        ))}
                    </div>

                    <button onClick={crearPedido} disabled={cargando}>
                        {cargando ? 'REGISTRANDO...' : 'CONFIRMAR PEDIDO Y MOSTRAR QR'}
                    </button>
                </>
            ) : (
                <>
                    <h3>Pedido: {pedido.numero_pedido}</h3>
                    <p>Escanea el código QR para pagar.</p>

                    <div className="qr-contenedor">
                        <img src={qrCopacabana} alt="Código QR de pago Copacabana" />
                    </div>

                    <h3>Total a pagar</h3>
                    <strong>Bs. {total}</strong>

                    {!avisoEnviado ? (
                        <button onClick={avisarPago} disabled={cargando}>
                            {cargando ? 'ENVIANDO...' : 'YA REALICÉ EL PAGO'}
                        </button>
                    ) : (
                        <p>Tu aviso fue enviado. Espera a que el negocio verifique tu pago.</p>
                    )}
                </>
            )}

            {error && <p className="error">{error}</p>}

            <button onClick={volver}>← Volver</button>
        </section>
    )
}

export default PagoQR