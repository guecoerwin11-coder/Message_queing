const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})


const sendWelcomeEmail = async (to, name) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to,
        subject: `Welcome`,
        html: `<h1> Welcome ${name}</h1>
            <p>thanks for joining our group</p>
        `
    })

    console.log("Welcome mail is send")
}

const resetPassword = async( to, name, resetlink) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to,
        subject:"Reset Password",
        html: `
            <h1> Hi ${name}</h1>
            <p>Click reset password</p>
            <a href="${resetLink}">RESET PASSWORD</a>
        `
    })

    console.log('Reset link send')
}

const reminderEmail = async (to, name) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to,
        subject: 'We miss you',
        html: `
            <h1>Its been a while ${name}</h1>
            `
    })

    console.log("reminder is send")
}

module.exports ={
    sendWelcomeEmail, resetPassword, reminderEmail
}