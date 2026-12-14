import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import sequelize from './config/database.js'
import Producto from './models/Producto.js'
import productosRoutes from './routes/productos.js'
import Pedido from './models/Pedido.js'
import Cliente from './models/Cliente.js'
import DetallePedido from './models/DetallePedido.js'
import Pago from './models/Pago.js'
import pedidosRoutes from './routes/pedidos.js'
import pagosRoutes from './routes/pagos.js'
import adminRoutes from './routes/admin.js'
import usuariosRoutes from './routes/usuarios.js'
import verificarToken, { verificarRol } from './middlewares/auth.js'


dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static('uploads'))
app.use('/productos', productosRoutes)
app.use('/pedidos', pedidosRoutes)
app.use('/pagos', pagosRoutes)
app.use('/admin', adminRoutes)
app.use('/usuarios', usuariosRoutes)
// Relaciones entre clientes y pedidos

Pedido.belongsTo(Cliente, {
    foreignKey: 'cliente_id',
    as: 'cliente',
    constraints: false
})

Cliente.hasMany(Pedido, {
    foreignKey: 'cliente_id',
    as: 'pedidos',
    constraints: false
})

// Relaciones entre pedidos y detalles

Pedido.hasMany(DetallePedido, {
    foreignKey: 'pedido_id',
    as: 'detalles'
})

DetallePedido.belongsTo(Pedido, {
    foreignKey: 'pedido_id',
    as: 'pedido'
})

// Relaciones entre productos y detalles

Producto.hasMany(DetallePedido, {
    foreignKey: 'producto_id',
    as: 'detalles'
})

DetallePedido.belongsTo(Producto, {
    foreignKey: 'producto_id',
    as: 'producto'
})
// Relaciones entre pedidos y pagos
Pedido.hasMany(Pago, {
    foreignKey: 'pedido_id',
    as: 'pagos'
})

Pago.belongsTo(Pedido, {
    foreignKey: 'pedido_id',
    as: 'pedido'
})

app.get('/', (req, res) => {
    res.json({
        mensaje: 'Bienvenido al sistema Pescadería Copacabana'
    })
})
// Ruta protegida: solo administradores
app.get('/prueba-admin', verificarToken, verificarRol('administrador'), (req, res) => {
    res.json({
        mensaje: 'Bienvenido administrador',
        usuario: req.usuario
    })
})

// Ruta protegida: cualquier usuario autenticado
app.get('/prueba-usuario', verificarToken, (req, res) => {
    res.json({
        mensaje: 'Acceso permitido',
        usuario: req.usuario
    })
})

const PORT = process.env.PORT || 3001

async function iniciarServidor() {
    try {
        await sequelize.authenticate()

        console.log('Conexión con MySQL exitosa')
        console.log('Modelos y relaciones cargados correctamente')
        const productos = await Producto.findAll()

        console.log('Productos registrados:', productos.length)
        app.listen(PORT, () => {
            console.log(`Servidor funcionando en http://localhost:${PORT}`)
        })

    } catch (error) {
        console.error('Error al conectar con MySQL:', error.message)
    }
}

iniciarServidor()