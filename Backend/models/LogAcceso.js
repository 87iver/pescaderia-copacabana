import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const LogAcceso = sequelize.define('LogAcceso', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    ip: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    evento: {
        type: DataTypes.ENUM('INGRESO', 'SALIDA'),
        allowNull: false
    },
    navegador: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    fecha_hora: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'logs_acceso',
    timestamps: false
})

export default LogAcceso