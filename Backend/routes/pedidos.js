import express from 'express'
import { Op } from 'sequelize'
import sequelize from '../config/database.js'

import Pedido from '../models/Pedido.js'
import Cliente from '../models/Cliente.js'
import Producto from '../models/Producto.js'
import DetallePedido from '../models/DetallePedido.js'
import Pago from '../models/Pago.js'
import verificarToken, { verificarRol } from '../middlewares/auth.js'


const router = express.Router()

// POST: Registrar un pedido completo
router.post('/', async (req, res) => {

    const transaction = await sequelize.transaction()

    try {

        const { cliente, tipo_entrega, productos } = req.body

        // Validar tipo de entrega
        if (!['LOCAL', 'RECOGER'].includes(tipo_entrega)) {
            await transaction.rollback()

            return res.status(400).json({
                mensaje: 'El tipo de entrega debe ser LOCAL o RECOGER'
            })
        }

        // Validar productos
        if (!Array.isArray(productos) || productos.length === 0) {
            await transaction.rollback()

            return res.status(400).json({
                mensaje: 'El pedido debe contener al menos un producto'
            })
        }

        // Registrar cliente solamente si proporciona algún dato
        let clienteId = null

        if (cliente && (
            cliente.nombre ||
            cliente.telefono ||
            cliente.numero_documento
        )) {

            const nuevoCliente = await Cliente.create({
                nombre: cliente.nombre || null,
                telefono: cliente.telefono || null,
                tipo_documento: cliente.tipo_documento || 'NINGUNO',
                numero_documento: cliente.numero_documento || null
            }, { transaction })

            clienteId = nuevoCliente.id
        }

        let total = 0
        const detalles = []

        // Comprobar cada producto y calcular el total
        for (const item of productos) {

            const cantidad = Number(item.cantidad)

            if (!Number.isInteger(cantidad) || cantidad <= 0) {
                throw new Error('La cantidad de productos no es válida')
            }

            const producto = await Producto.findOne({
                where: {
                    id: item.producto_id,
                    activo: true
                },
                transaction
            })

            if (!producto) {
                throw new Error(
                    `El producto ${item.producto_id} no existe o está inactivo`
                )
            }

            const precio = Number(producto.precio)

            total += precio * cantidad

            detalles.push({
                producto_id: producto.id,
                nombre_producto: producto.nombre,
                precio: precio,
                cantidad: cantidad,
                recado: item.recado || null
            })
        }

        // Crear pedido con identificador temporal único
        const pedido = await Pedido.create({
            numero_pedido: `TMP${Date.now()}${Math.floor(Math.random() * 100)}`,
            cliente_id: clienteId,
            tipo_entrega,
            total
        }, { transaction })

        // Generar número definitivo usando el ID del pedido
        const numeroPedido = `PED-${String(pedido.id).padStart(4, '0')}`

        await pedido.update({
            numero_pedido: numeroPedido
        }, { transaction })

        // Registrar los detalles del pedido
        for (const detalle of detalles) {

            await DetallePedido.create({
                pedido_id: pedido.id,
                ...detalle
            }, { transaction })

        }

        // Confirmar todas las operaciones
        await transaction.commit()

        res.status(201).json({
            mensaje: 'Pedido registrado correctamente',
            pedido: {
                id: pedido.id,
                numero_pedido: pedido.numero_pedido,
                total: pedido.total,
                estado: pedido.estado
            }
        })

    } catch (error) {

        await transaction.rollback()

        res.status(500).json({
            mensaje: 'Error al registrar el pedido',
            error: error.message
        })

    }

})

// GET: Consultar todos los pedidos con sus detalles
router.get('/', verificarToken, verificarRol('administrador'),async (req, res) => {
    try {
        const pedidos = await Pedido.findAll({
            where: {
                estado: 'PENDIENTE'
            },
            include: [
                {model: DetallePedido,as: 'detalles'},
                {model: Cliente,as: 'cliente',required: false},
                { model: Pago, as: 'pagos' }
            ],
            order: [['fecha', 'DESC']]
        })

        res.json(pedidos)

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar los pedidos',
            error: error.message
        })
    }
})

// GET: Consultar un pedido por su número
router.get('/:numero_pedido', async (req, res) => {
    try {
        const pedido = await Pedido.findOne({
            where: {
                numero_pedido: req.params.numero_pedido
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
                }
            ]
        })

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            })
        }

        res.json(pedido)

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar el pedido',
            error: error.message
        })
    }
})

// PUT: Marcar un pedido como entregado
router.put('/:numero_pedido/entregar', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const pedido = await Pedido.findOne({
            where: {
                numero_pedido: req.params.numero_pedido
            }
        })

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            })
        }

        if (pedido.estado !== 'PENDIENTE') {
            return res.status(400).json({
                mensaje: 'Este pedido no se encuentra pendiente'
            })
        }

        // Buscar el pago del pedido
        const pago = await Pago.findOne({
            where: {
                pedido_id: pedido.id
            }
        })

        // Comprobar que el pago esté confirmado
        if (!pago || pago.estado !== 'CONFIRMADO') {
            return res.status(400).json({
                mensaje: 'No se puede entregar el pedido: el pago no está confirmado'
            })
        }

        await pedido.update({
            estado: 'ENTREGADO'
        })

        res.json({
            mensaje: 'Pedido marcado como entregado correctamente',
            pedido
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al actualizar el pedido',
            error: error.message
        })
    }
})
export default router