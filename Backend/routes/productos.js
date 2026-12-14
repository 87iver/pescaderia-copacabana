import express from 'express'
import Producto from '../models/Producto.js'
import DetallePedido from '../models/DetallePedido.js'
import verificarToken, { verificarRol } from '../middlewares/auth.js'
import subirImagen from '../middlewares/subirImagen.js'


const router = express.Router()

// GET: Obtener todos los productos activos
router.get('/', async (req, res) => {
    try {
        const productos = await Producto.findAll({
            where: {
                activo: true
            }
        })

        res.json(productos)

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los productos',
            error: error.message
        })
    }
})

// GET: Obtener todos los productos para administración
router.get('/admin/todos', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const productos = await Producto.findAll()

        res.json(productos)

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los productos',
            error: error.message
        })
    }
})

// GET: Buscar producto por ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params

        const producto = await Producto.findOne({
            where: {
                id,
                activo: true
            }
        })

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            })
        }

        res.json(producto)

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al buscar el producto',
            error: error.message
        })
    }
})

// POST: Registrar producto
router.post('/', verificarToken, verificarRol('administrador'), subirImagen.single('imagen'), async (req, res) => {
    try {
        const { nombre, descripcion, precio, imagen } = req.body

        if (!nombre || !precio) {
            return res.status(400).json({
                mensaje: 'El nombre y el precio son obligatorios'
            })
        }

        if (Number(precio) <= 0 || !Number.isFinite(Number(precio))) {
            return res.status(400).json({
                mensaje: 'El precio debe ser mayor a cero'
            })
        }

        const nuevoProducto = await Producto.create({
            nombre,
            descripcion,
            precio,
            imagen
        })

        res.status(201).json({
            mensaje: 'Producto registrado correctamente',
            producto: nuevoProducto
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al registrar el producto',
            error: error.message
        })
    }
})

// PUT: Modificar producto
router.put('/:id', verificarToken, verificarRol('administrador'),subirImagen.single('imagen'), async (req, res) => {
    try {
        const { id } = req.params

        const { nombre, descripcion, precio } = req.body
            
        const imagen = req.file
            ? `/uploads/productos/${req.file.filename}`
            : producto.imagen

        const producto = await Producto.findOne({
            where: {
                id,
                activo: true
            }
        })

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            })
        }

        if (!nombre || !precio || Number(precio) <= 0 ||
            !Number.isFinite(Number(precio))) {
            return res.status(400).json({
                mensaje: 'Ingrese un nombre y un precio válido'
            })
        }

        await producto.update({
            nombre,
            descripcion,
            precio,
            imagen
        })

        res.json({
            mensaje: 'Producto actualizado correctamente',
            producto
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al modificar el producto',
            error: error.message
        })
    }
})

// DELETE: Eliminación lógica
router.delete('/:id', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const { id } = req.params

        const producto = await Producto.findOne({
            where: {
                id,
                activo: true
            }
        })

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            })
        }

        await producto.update({
            activo: false,
            eliminado_at: new Date()
        })

        res.json({
            mensaje: 'Producto eliminado correctamente'
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al eliminar el producto',
            error: error.message
        })
    }
})
// PUT: Reactivar producto
router.put('/:id/activar', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const { id } = req.params

        const producto = await Producto.findByPk(id)

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            })
        }

        if (producto.activo) {
            return res.status(400).json({
                mensaje: 'El producto ya está activo'
            })
        }

        await producto.update({
            activo: true,
            eliminado_at: null
        })

        res.json({
            mensaje: 'Producto reactivado correctamente',
            producto
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al reactivar el producto',
            error: error.message
        })
    }
})

// DELETE: Eliminar producto definitivamente
router.delete('/:id/definitivo', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const { id } = req.params

        const producto = await Producto.findByPk(id)

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            })
        }

        // Comprobar si el producto tiene pedidos registrados
        const detalles = await DetallePedido.count({
            where: {
                producto_id: id
            }
        })

        if (detalles > 0) {
            return res.status(400).json({
                mensaje: 'No se puede eliminar definitivamente: este plato tiene pedidos registrados'
            })
        }

        await producto.destroy()

        res.json({
            mensaje: 'Producto eliminado definitivamente'
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al eliminar definitivamente el producto',
            error: error.message
        })
    }
})
export default router