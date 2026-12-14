import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { randomUUID } from 'crypto'

const carpetaImagenes = 'uploads/productos'

// Crear la carpeta automáticamente si no existe
fs.mkdirSync(carpetaImagenes, { recursive: true })

const almacenamiento = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, carpetaImagenes)
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase()
        cb(null, randomUUID() + extension)
    }
})

const filtroImagenes = (req, file, cb) => {
    const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp']

    if (tiposPermitidos.includes(file.mimetype)) {
        cb(null, true)
    } else {
        cb(new Error('Solo se permiten imágenes JPG, PNG o WEBP'))
    }
}

const subirImagen = multer({
    storage: almacenamiento,
    fileFilter: filtroImagenes,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
})

export default subirImagen