import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const DetallePedido = sequelize.define('DetallePedido', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    pedido_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    producto_id: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    nombre_producto: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    precio: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    cantidad: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    recado: {
        type: DataTypes.JSON,
        allowNull: true
    }
}, {
    tableName: 'detalle_pedido',
    timestamps: false
})

export default DetallePedido