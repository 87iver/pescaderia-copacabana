import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'
const Cliente = sequelize.define('Cliente', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    telefono: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    tipo_documento: {
        type: DataTypes.ENUM('CI', 'NIT', 'NINGUNO'),
        defaultValue: 'NINGUNO'
    },
    numero_documento: {
        type: DataTypes.STRING(30),
        allowNull: true
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'clientes',
    timestamps: false
})
export default Cliente