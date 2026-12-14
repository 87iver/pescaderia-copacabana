import express from 'express'
import Pedido from '../models/Pedido.js'
import DetallePedido from '../models/DetallePedido.js'
import Cliente from '../models/Cliente.js'
import Pago from '../models/Pago.js'
import verificarToken, { verificarRol } from '../middlewares/auth.js'

const router = express.Router()

// GET: Consultar pedidos pendientes para el panel administrativo
router.get('/pedidos', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {

        const pedidos = await Pedido.findAll({
            where: {
                estado: 'PENDIENTE'
            },
            include: [
                {
                    model: DetallePedido,
                    as: 'detalles'
                },
                {
                    model: Cliente,
                    as: 'cliente',
                    required: false
                },
                {
                    model: Pago,
                    as: 'pagos'
                }
            ],
            order: [['fecha', 'DESC']]
        })

        res.json(pedidos)

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar los pedidos del panel',
            error: error.message
        })
    }
})

export default router