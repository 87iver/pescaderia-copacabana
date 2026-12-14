import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Pago = sequelize.define('Pago', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    pedido_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    metodo: {
        type: DataTypes.ENUM('QR', 'EFECTIVO'),
        allowNull: false
    },
    monto: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    estado: {
        type: DataTypes.ENUM('PENDIENTE','POR_VERIFICAR', 'CONFIRMADO', 'RECHAZADO'),
        defaultValue: 'PENDIENTE'
    },
    fecha: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'pagos',
    timestamps: false
})

export default Pago