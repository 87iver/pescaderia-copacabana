import jwt from 'jsonwebtoken'

const verificarToken = (req, res, next) => {
    try {
        const autorizacion = req.headers.authorization

        if (!autorizacion) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión'
            })
        }

        const token = autorizacion.split(' ')[1]

        if (!token) {
            return res.status(401).json({
                mensaje: 'Token no proporcionado'
            })
        }

        const datos = jwt.verify(token, process.env.JWT_SECRET)

        req.usuario = datos

        next()

    } catch (error) {
        console.log('ERROR JWT:', error.message)

        return res.status(401).json({
            mensaje: 'Token inválido o expirado',
            error: error.message
        })
    }
}

export default verificarToken
// Verificar permisos según el rol
export const verificarRol = (...rolesPermitidos) => {
    return (req, res, next) => {

        if (!req.usuario) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión'
            })
        }

        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para realizar esta acción'
            })
        }

        next()
    }
}