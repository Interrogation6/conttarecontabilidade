class EmailSender {
    /**
     * Notifica novo usuário de que sua conta foi criada com sucesso e está pronta para ser utilizada.
     * @param {Parameters} emailParams - Parametros de template de email seguindo padrões do EmailJS. (name, email e password)
     */
    static async notifCriarConta(emailParams) {
        const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: 'service_k7s7am8',
                template_id: 'template_hbjjocm',
                user_id: 'HNOUx4jWE46zEj0J7', // Public Key
                template_params: emailParams,
            })
        });

        if (r.ok) {
            console.log("Email enviado!");
        } else {
            const txt = await r.text();
            console.error('Erro ao enviar email:', txt);
        }
    };

    /**
     * Notifica usuário de que sua conta foi inativada e não pode ser utilizada mais.
     * @param {Parameters} emailParams - Parametros de template de email seguindo padrões do EmailJS. (name, email e password)
     */
    static async notifInativarConta(emailParams) {
        const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: 'service_k7s7am8',
                template_id: 'template_4oynyhy',
                user_id: 'HNOUx4jWE46zEj0J7', // Public Key
                template_params: emailParams,
            })
        });

        if (r.ok) {
            console.log("Email enviado!");
        } else {
            const txt = await r.text();
            console.error('Erro ao enviar email:', txt);
        }
    }

    /**
     * Notifica usuário de que sua conta foi inativada e não pode ser utilizada mais.
     * @param {Parameters} emailParams - Parametros de template de email seguindo padrões do EmailJS. (name, email e password)
     */
    static async notifAtivarConta(emailParams) {
        const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: 'service_k7s7am8',
                template_id: 'template_hbjjocm',
                user_id: 'HNOUx4jWE46zEj0J7', // Public Key
                template_params: emailParams,
            })
        });

        if (r.ok) {
            console.log("Email enviado!");
        } else {
            const txt = await r.text();
            console.error('Erro ao enviar email:', txt);
        }
    }
}

export default EmailSender;