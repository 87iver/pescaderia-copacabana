import express from 'express'
import bcrypt from 'bcryptjs'
import Usuario from '../models/Usuario.js'
import jwt from 'jsonwebtoken'
import verificarToken, { verificarRol } from '../middlewares/auth.js'
import transporter from '../config/correo.js'
import { randomInt, createHash, randomUUID } from 'crypto'
import LogAcceso from '../models/LogAcceso.js'
import svgCaptcha from 'svg-captcha'

const router = express.Router()
// Almacenar CAPTCHAs temporalmente
const captchas = new Map()

// GET: Generar CAPTCHA
router.get('/captcha', (req, res) => {
    try {
        const captcha = svgCaptcha.create({
            size: 5,
            noise: 2,
            color: true,
            background: '#FFF7ED',
            ignoreChars: '0o1i'
        })

        const id = randomUUID()

        // Guardar respuesta durante 5 minutos
        captchas.set(id, {
            respuesta: captcha.text.toLowerCase(),
            expiracion: Date.now() + 5 * 60 * 1000
        })

        const imagen = `data:image/svg+xml;base64,${Buffer.from(captcha.data).toString('base64')}`

        res.json({
            captchaId: id,
            imagen
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al generar CAPTCHA'
        })
    }
})


// POST: Registrar un nuevo usuario
router.post('/registro', async (req, res) => {
    try {
        const { nombre, email, password } = req.body

        // Validar campos obligatorios
        if (!nombre || !email || !password) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            })
        }

        // Validar formato del correo
        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!emailValido.test(email)) {
            return res.status(400).json({
                mensaje: 'El correo electrónico no es válido'
            })
        }

        // Evaluar fortaleza de contraseña
        let nivel = 0

        if (password.length >= 8) nivel++
        if (/[A-Z]/.test(password)) nivel++
        if (/[a-z]/.test(password)) nivel++
        if (/[0-9]/.test(password)) nivel++
        if (/[^A-Za-z0-9]/.test(password)) nivel++

        let fortaleza = 'Débil'

        if (nivel >= 4) fortaleza = 'Fuerte'
        else if (nivel >= 3) fortaleza = 'Intermedia'

        if (fortaleza === 'Débil') {
            return res.status(400).json({
                mensaje: 'La contraseña es débil. Utiliza al menos 8 caracteres, mayúsculas, minúsculas, números y símbolos.',
                fortaleza
            })
        }

        // Comprobar si el correo ya existe
        const usuarioExistente = await Usuario.findOne({
            where: { email }
        })

        if (usuarioExistente) {
            return res.status(400).json({
                mensaje: 'Este correo ya está registrado'
            })
        }

        // Encriptar contraseña
        const passwordEncriptada = await bcrypt.hash(password, 10)

        // Validar rol
        

        // Crear usuario
        const nuevoUsuario = await Usuario.create({
            nombre,
            email,
            password: passwordEncriptada,
            rol: 'atencion'
        })

        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: {
                id: nuevoUsuario.id,
                nombre: nuevoUsuario.nombre,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol,
                fortaleza
            }
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al registrar el usuario',
            error: error.message
        })
    }
})

// POST: Solicitar recuperación de contraseña
router.post('/recuperar-password', async (req, res) => {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({
                mensaje: 'Debes ingresar tu correo electrónico'
            })
        }

        const usuario = await Usuario.findOne({
            where: { email }
        })

        if (!usuario || !usuario.activo) {
            return res.json({
                mensaje: 'Si el correo está registrado, recibirás un código de recuperación'
            })
        }

        // Generar código aleatorio de 6 dígitos
        const codigo = randomInt(100000, 1000000).toString()

        // Guardar el código encriptado
        const codigoEncriptado = createHash('sha256')
            .update(codigo)
            .digest('hex')

        // El código vence en 15 minutos
        const expiracion = new Date()
        expiracion.setMinutes(expiracion.getMinutes() + 15)

        await usuario.update({
            token_recuperacion: codigoEncriptado,
            token_expira: expiracion
        })

        // Enviar correo
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: usuario.email,
            subject: 'Recuperación de contraseña - Copacabana',
            html: `
                <h2>Recuperación de contraseña</h2>
                <p>Hola ${usuario.nombre},</p>
                <p>Tu código de recuperación es:</p>
                <h1>${codigo}</h1>
                <p>Este código vence en 15 minutos.</p>
                <p>Si no solicitaste este cambio, ignora este correo.</p>
            `
        })

        res.json({
            mensaje: 'Si el correo está registrado, recibirás un código de recuperación'
        })

    } catch (error) {
        console.log('ERROR RECUPERACIÓN:', error.message)

        res.status(500).json({
            mensaje: 'No se pudo procesar la solicitud de recuperación'
        })
    }
})

// POST: Iniciar sesión
router.post('/login', async (req, res) => {
    try {
        const { email, password, captchaId, captchaRespuesta } = req.body

        // Validar campos
        if (!email || !password) {
            return res.status(400).json({
                mensaje: 'Debes ingresar correo y contraseña'
            })
        }

        // Validar CAPTCHA
        const captchaGuardado = captchas.get(captchaId)

        if (!captchaGuardado || Date.now() > captchaGuardado.expiracion) {
            if (captchaId) captchas.delete(captchaId)

            return res.status(400).json({
                mensaje: 'El CAPTCHA expiró. Solicita uno nuevo.'
            })
        }

        // El CAPTCHA solo puede utilizarse una vez
        captchas.delete(captchaId)

        if (
            captchaGuardado.respuesta !==
            String(captchaRespuesta || '').trim().toLowerCase()
        ) {
            return res.status(400).json({
                mensaje: 'El CAPTCHA es incorrecto. Intenta nuevamente.'
            })
        }

        // Buscar usuario
        const usuario = await Usuario.findOne({
            where: { email }
        })

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            })
        }

        // Verificar si está activo
        if (!usuario.activo) {
            return res.status(403).json({
                mensaje: 'Esta cuenta está desactivada'
            })
        }

        // Comprobar si está bloqueado
        if (usuario.bloqueado_hasta && new Date() < new Date(usuario.bloqueado_hasta)) {
            return res.status(403).json({
                mensaje: 'Cuenta bloqueada temporalmente. Intenta más tarde.',
                bloqueado_hasta: usuario.bloqueado_hasta
            })
        }

        // Verificar contraseña
        const passwordCorrecta = await bcrypt.compare(
            password,
            usuario.password
        )

        if (!passwordCorrecta) {
            // Registrar intento fallido
            await LogAcceso.create({
                usuario_id: usuario.id,
                ip: req.ip,
                navegador: req.headers['user-agent'],
                evento: 'FALLIDO'
        })  
        const nuevosIntentos = usuario.intentos + 1

        if (nuevosIntentos >= 3) {
                    const fechaBloqueo = new Date()
                    fechaBloqueo.setMinutes(fechaBloqueo.getMinutes() + 15)

                    await usuario.update({
                        intentos: 0,
                        bloqueado_hasta: fechaBloqueo
                    })

                    return res.status(403).json({
                        mensaje: 'Cuenta bloqueada por 15 minutos debido a 3 intentos fallidos'
                    })
                }

                await usuario.update({
                    intentos: nuevosIntentos
                })

                return res.status(401).json({
                    mensaje: 'Correo o contraseña incorrectos',
                    intentos_restantes: 3 - nuevosIntentos
                })
            }

        // Restablecer intentos fallidos
        await usuario.update({
            intentos: 0,
            bloqueado_hasta: null
        })

        // Registrar ingreso en logs
        await LogAcceso.create({
            usuario_id: usuario.id,
            ip: req.ip,
            navegador: req.headers['user-agent'],
            evento: 'INGRESO'
        })

        // Generar token JWT
        const token = jwt.sign(
            {
                id: usuario.id,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        )

        res.json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al iniciar sesión',
            error: error.message
        })
    }
})


// POST: Restablecer contraseña
router.post('/restablecer-password', async (req, res) => {
    try {
        const { email, codigo, nuevaPassword } = req.body

        if (!email || !codigo || !nuevaPassword) {
            return res.status(400).json({
                mensaje: 'Debes completar todos los campos'
            })
        }

        // Validar fortaleza de contraseña
        let nivel = 0

        if (nuevaPassword.length >= 8) nivel++
        if (/[A-Z]/.test(nuevaPassword)) nivel++
        if (/[a-z]/.test(nuevaPassword)) nivel++
        if (/[0-9]/.test(nuevaPassword)) nivel++
        if (/[^A-Za-z0-9]/.test(nuevaPassword)) nivel++

        if (nivel < 4) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres, mayúsculas, minúsculas, números y símbolos'
            })
        }

        const usuario = await Usuario.findOne({
            where: { email }
        })

        if (!usuario || !usuario.token_recuperacion) {
            return res.status(400).json({
                mensaje: 'Código inválido o expirado'
            })
        }

        // Comprobar código
        const codigoEncriptado = createHash('sha256')
            .update(codigo)
            .digest('hex')

        if (codigoEncriptado !== usuario.token_recuperacion) {
            return res.status(400).json({
                mensaje: 'Código incorrecto'
            })
        }

        // Comprobar expiración
        if (!usuario.token_expira || new Date() > new Date(usuario.token_expira)) {
            return res.status(400).json({
                mensaje: 'El código ha expirado. Solicita uno nuevo.'
            })
        }

        // Encriptar nueva contraseña
        const passwordEncriptada = await bcrypt.hash(nuevaPassword, 10)

        // Actualizar contraseña y eliminar código utilizado
        await usuario.update({
            password: passwordEncriptada,
            token_recuperacion: null,
            token_expira: null,
            intentos: 0,
            bloqueado_hasta: null
        })

        res.json({
            mensaje: 'Contraseña restablecida correctamente. Ya puedes iniciar sesión.'
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al restablecer la contraseña',
            error: error.message
        })
    }
})


// POST: Cerrar sesión
router.post('/logout', verificarToken, async (req, res) => {
    try {
        await LogAcceso.create({
            usuario_id: req.usuario.id,
            ip: req.ip,
            navegador: req.headers['user-agent'],
            evento: 'SALIDA'
        })

        res.json({
            mensaje: 'Sesión cerrada correctamente'
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al cerrar sesión',
            error: error.message
        })
    }
})

// GET: Consultar todos los usuarios (solo administrador)
router.get('/', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const usuarios = await Usuario.findAll({
            attributes: [
                'id',
                'nombre',
                'email',
                'rol',
                'intentos',
                'bloqueado_hasta',
                'activo',
                'created_at'
            ]
        })

        res.json(usuarios)

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar los usuarios',
            error: error.message
        })
    }
})

// GET: Consultar usuario por ID (solo administrador)
router.get('/:id', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(req.params.id, {
            attributes: [
                'id',
                'nombre',
                'email',
                'rol',
                'intentos',
                'bloqueado_hasta',
                'activo',
                'created_at'
            ]
        })

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            })
        }

        res.json(usuario)

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar el usuario',
            error: error.message
        })
    }
})

// PUT: Cambiar rol de usuario (solo administrador)
router.put('/:id/rol', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const { rol } = req.body

        const rolesPermitidos = [
            'administrador',
            'cajero',
            'atencion'
        ]

        if (!rolesPermitidos.includes(rol)) {
            return res.status(400).json({
                mensaje: 'El rol seleccionado no es válido'
            })
        }

        const usuario = await Usuario.findByPk(req.params.id)

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            })
        }

        await usuario.update({ rol })

        res.json({
            mensaje: 'Rol actualizado correctamente',
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al actualizar el rol',
            error: error.message
        })
    }
})

// PUT: Activar o desactivar usuario (solo administrador)
router.put('/:id/estado', verificarToken, verificarRol('administrador'), async (req, res) => {
    try {
        const { activo } = req.body

        if (typeof activo !== 'boolean') {
            return res.status(400).json({
                mensaje: 'El estado debe ser true o false'
            })
        }

        const usuario = await Usuario.findByPk(req.params.id)

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            })
        }

        if (usuario.id === req.usuario.id && activo === false) {
            return res.status(400).json({
                mensaje: 'No puedes desactivar tu propia cuenta'
            })
        }

        await usuario.update({ activo })

        res.json({
            mensaje: activo
                ? 'Usuario activado correctamente'
                : 'Usuario desactivado correctamente',
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                rol: usuario.rol,
                activo: usuario.activo
            }
        })

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al cambiar el estado del usuario',
            error: error.message
        })
    }
})
export default router