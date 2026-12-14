import { useState, useEffect  } from 'react'
import './Login.css'

function Login({ accesoExitoso }) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [cargando, setCargando] = useState(false)
    const [captchaId, setCaptchaId] = useState('')
    const [captchaImagen, setCaptchaImagen] = useState('')
    const [captchaRespuesta, setCaptchaRespuesta] = useState('')
    // Recuperación de contraseña
    const [modoRecuperacion, setModoRecuperacion] = useState(false)
    const [codigo, setCodigo] = useState('')
    const [nuevaPassword, setNuevaPassword] = useState('')
    const [mensaje, setMensaje] = useState('')
    const [pasoRecuperacion, setPasoRecuperacion] = useState(1)


    const cargarCaptcha = async () => {
        
        try {
            const respuesta = await fetch('http://localhost:3001/usuarios/captcha')
            const datos = await respuesta.json()

            setCaptchaId(datos.captchaId)
            setCaptchaImagen(datos.imagen)
            setCaptchaRespuesta('')
        } catch (error) {
            setError('No se pudo cargar el CAPTCHA')
        }
    }
    useEffect(() => {
        cargarCaptcha()
    }, [])

    const solicitarCodigo = async (e) => {
        e.preventDefault()
        setError('')
        setMensaje('')
        setCargando(true)

        try {
            const respuesta = await fetch('http://localhost:3001/usuarios/recuperar-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            })

            const datos = await respuesta.json()

            if (!respuesta.ok) {
                setError(datos.mensaje)
                return
            }

            setMensaje(datos.mensaje)
            setPasoRecuperacion(2)

        } catch (error) {
            setError('No se pudo conectar con el servidor')
        } finally {
            setCargando(false)
        }
    }
    const restablecerPassword = async (e) => {
    e.preventDefault()
    setError('')
    setMensaje('')
    setCargando(true)

    try {
        const respuesta = await fetch('http://localhost:3001/usuarios/restablecer-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                codigo,
                nuevaPassword
            })
        })

        const datos = await respuesta.json()

        if (!respuesta.ok) {
            setError(datos.mensaje)
            return
        }

        setMensaje(datos.mensaje)
        setPassword('')
        setNuevaPassword('')
        setCodigo('')
        setPasoRecuperacion(1)
        setModoRecuperacion(false)

    } catch (error) {
        setError('No se pudo conectar con el servidor')
    } finally {
        setCargando(false)
    }
}
    const iniciarSesion = async (e) => {
        e.preventDefault()
        setError('')
        setCargando(true)

        try {
            const respuesta = await fetch('http://localhost:3001/usuarios/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email,
                    password,
                    captchaId,
                    captchaRespuesta
                })
            })

            const datos = await respuesta.json()

            if (!respuesta.ok) {
                setError(datos.mensaje)
                await cargarCaptcha()
                return
            }

            if (datos.usuario.rol !== 'administrador') {
                setError('No tienes permisos de administrador')
                return
            }

            localStorage.setItem('token', datos.token)

            accesoExitoso()

        } catch (error) {
            setError('No se pudo conectar con el servidor')
        } finally {
            setCargando(false)
        }
    }

    return (
        <div className="login-contenedor">
            <div className="login-tarjeta">

                <div className="login-logo">🐟</div>

                <h1>PESCADERÍA COPACABANA</h1>

                <p className="login-subtitulo">
                    Panel de administración
                </p>

                {modoRecuperacion && (
                    <form onSubmit={pasoRecuperacion === 1 ? solicitarCodigo : restablecerPassword}>

                        <h2>Recuperar contraseña</h2>

                        {pasoRecuperacion === 1 ? (
                            <>
                                <div className="login-grupo">
                                    <label>Correo electrónico</label>
                                    <input
                                        type="email"
                                        placeholder="Ingresa tu correo"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>

                                <button
                                    className="login-boton"
                                    type="submit"
                                    disabled={cargando}
                                >
                                    {cargando ? 'ENVIANDO...' : 'ENVIAR CÓDIGO'}
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="login-grupo">
                                    <label>Código de recuperación</label>
                                    <input
                                        type="text"
                                        placeholder="Código de 6 dígitos"
                                        maxLength="6"
                                        value={codigo}
                                        onChange={(e) => setCodigo(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="login-grupo">
                                    <label>Nueva contraseña</label>
                                    <input
                                        type="password"
                                        placeholder="Ingresa tu nueva contraseña"
                                        value={nuevaPassword}
                                        onChange={(e) => setNuevaPassword(e.target.value)}
                                        required
                                    />
                                </div>

                                <button
                                    className="login-boton"
                                    type="submit"
                                    disabled={cargando}
                                >
                                    {cargando ? 'GUARDANDO...' : 'CAMBIAR CONTRASEÑA'}
                                </button>
                            </>
                        )}

                        {mensaje && <p>{mensaje}</p>}
                        {error && <p className="login-error">{error}</p>}

                        <button
                            type="button"
                            onClick={() => {
                                setModoRecuperacion(false)
                                setPasoRecuperacion(1)
                                setError('')
                                setMensaje('')
                            }}
                        >
                            Volver al inicio de sesión
                        </button>

                    </form>
                )}



               {!modoRecuperacion && (
                     <form onSubmit={iniciarSesion}>

                    <div className="login-grupo">
                        <label>Correo electrónico</label>
                        <input
                            type="email"
                            placeholder="Ingresa tu correo"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="login-grupo">
                        <label>Contraseña</label>
                        <input
                            type="password"
                            placeholder="Ingresa tu contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="login-captcha">
                        <label>Verificación de seguridad</label>
                        {captchaImagen ? (
                            <img src={captchaImagen} alt="CAPTCHA" />
                        ) : (
                            <p>Cargando CAPTCHA...</p>
                        )}
                        <button
                            type="button"
                            onClick={cargarCaptcha}
                            className="captcha-recargar"
                        >
                            ↻ Cambiar imagen
                        </button>

                        <input
                            type="text"
                            placeholder="Escribe los caracteres de la imagen"
                            value={captchaRespuesta}
                            onChange={(e) => setCaptchaRespuesta(e.target.value)}
                            required
                        />

                    </div>
                    {error && (
                        <p className="login-error">{error}</p>
                    )}

                    <button
                        className="login-boton"
                        type="submit"
                        disabled={cargando}
                    >
                        {cargando ? 'INGRESANDO...' : 'INICIAR SESIÓN'}
                    </button>

                </form>
                )}

                <div className="login-pie">
                    © Pescadería Copacabana
                    <br />
                    Sistema de gestión administrativa
                </div>

            </div>
        </div>
    )
}

export default Login