import express from 'express'
import Pago from '../models/Pago.js'
import Pedido from '../models/Pedido.js'
import verificarToken, { verificarRol } from '../middlewares/auth.js'


const router = express.Router()

// POST: Registrar un pago
router.post('/', async (req, res) => {
    try {
        const { pedido_id, metodo } = req.body

        if (!pedido_id || !['QR', 'EFECTIVO'].includes(metodo)) {
            return res.status(400).json({
                mensaje: 'El pedido y el método de pago son obligatorios'
            })
        }

        const pedido = await Pedido.findByPk(pedido_id)

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'El pedido no existe'
            })
        }

        if (pedido.estado === 'ENTREGADO') {
            return res.status(400).json({
                mensaje: 'No se puede registrar un pago para un pedido entregado'
            })
        }
        // Verificar si el pedido ya tiene un pago registrado
        const pagoExistente = await Pago.findOne({
            where: { pedido_id }
        })

        if (pagoExistente) {
            return res.status(400).json({
                mensaje: 'Este pedido ya tiene un pago registrado',
                pago: pagoExistente
            })
        }

        const pago = await Pago.create({
            pedido_id,
            metodo,
            monto: pedido.total,
            estado: 'PENDIENTE'
        })

        res.status(201).json({
            mensaje: 'Pago registrado correctamente',
            pago
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al registrar el pago',
            error: error.message
        })
    }
})

// GET: Consultar todos los pagos
router.get('/', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const pagos = await Pago.findAll({
            include: [{
                model: Pedido,
                as: 'pedido'
            }],
            order: [['fecha', 'DESC']]
        })

        res.json(pagos)

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar los pagos',
            error: error.message
        })
    }
})
// PUT: El cliente avisa que ya realizó el pago
router.put('/:id/avisar', async (req, res) => {
    try {
        const pago = await Pago.findByPk(req.params.id)

        if (!pago) {
            return res.status(404).json({
                mensaje: 'El pago no existe'
            })
        }

        if (pago.metodo !== 'QR') {
            return res.status(400).json({
                mensaje: 'Esta opción solo está disponible para pagos QR'
            })
        }

        if (pago.estado !== 'PENDIENTE') {
            return res.status(400).json({
                mensaje: 'Este pago ya fue procesado o ya se avisó'
            })
        }

        pago.estado = 'POR_VERIFICAR'
        await pago.save()

        res.json({
            mensaje: 'Aviso de pago recibido. Esperando verificación.',
            pago
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al avisar el pago',
            error: error.message
        })
    }
})


// PUT: El administrador confirma que recibió el dinero
router.put('/:id/confirmar', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const pago = await Pago.findByPk(req.params.id)

        if (!pago) {
            return res.status(404).json({
                mensaje: 'El pago no existe'
            })
        }

        if (pago.estado !== 'POR_VERIFICAR' &&
        !(pago.metodo === 'EFECTIVO' && pago.estado === 'PENDIENTE')) {
            return res.status(400).json({
                mensaje: 'El pago no puede ser confirmado en su estado actual'
            })
        }

        pago.estado = 'CONFIRMADO'
        await pago.save()

        res.json({
            mensaje: 'Pago confirmado correctamente',
            pago
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al confirmar el pago',
            error: error.message
        })
    }
})
export default router