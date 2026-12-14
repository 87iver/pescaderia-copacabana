import transporter from './config/correo.js'

async function probarCorreo() {
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER,
            subject: 'Prueba de Pescadería Copacabana',
            text: '¡El envío de correos funciona correctamente!'
        })

        console.log('¡Correo enviado correctamente!')
    } catch (error) {
        console.error('Error al enviar el correo:', error.message)
    }
}

probarCorreo()