import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Producto = sequelize.define('Producto', {

    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false
    },

    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    precio: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },

    imagen: {
        type: DataTypes.STRING(255),
        allowNull: true
    },

    activo: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },

    eliminado_at: {
        type: DataTypes.DATE,
        allowNull: true
    },

    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }

}, {
    tableName: 'productos',
    timestamps: false
})

export default Producto