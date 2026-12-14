import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Pedido = sequelize.define('Pedido', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    numero_pedido: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    },
    cliente_id: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    tipo_entrega: {
        type: DataTypes.ENUM('LOCAL', 'RECOGER'),
        allowNull: false
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    estado: {
        type: DataTypes.ENUM(
            'PENDIENTE',
            'PREPARANDO',
            'LISTO',
            'ENTREGADO',
            'CANCELADO'
        ),
        defaultValue: 'PENDIENTE'
    },
    fecha: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'pedidos',
    timestamps: false
})

export default Pedido