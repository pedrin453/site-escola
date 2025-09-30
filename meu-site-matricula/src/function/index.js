// functions/index.js

const functions = require('firebase-functions');
const nodemailer = require('nodemailer');

// ⚠️ Configuração do Gmail/Nodemailer
// Certifique-se de ter definido estas variáveis no terminal
// com a Senha de App do Google:
// firebase functions:config:set gmail.email="seu-email-que-vai-enviar@gmail.com" gmail.password="sua-senha-de-app-aqui"

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: functions.config().gmail.email,
        pass: functions.config().gmail.password,
    },
});

// Cloud Function acionada quando um novo documento é criado na coleção 'matriculas'
exports.enviarRelatorioMatricula = functions.firestore
    .document('matriculas/{matriculaId}')
    .onCreate(async (snap, context) => {
        const data = snap.data();
        const matriculaId = context.params.matriculaId;
        
        // Formata a data de envio
        const dataEnvioFormatada = data.data_envio.toDate().toLocaleDateString('pt-BR');
        
        // Corpo do e-mail com todos os dados e links para documentos
        const mailOptions = {
            from: `Sistema de Matrículas <${functions.config().gmail.email}>`,
            to: 'secretaria@sua-escola.com', // ⚠️ Mude para o e-mail de destino!
            subject: `⚠️ NOVA MATRÍCULA: ${data.nome_aluno} (${data.tipo_processo})`,
            html: `
                <h2>Relatório de Matrícula/Rematrícula</h2>
                <p><strong>ID da Matrícula:</strong> #${matriculaId.substring(0, 8)}</p>
                <p><strong>Enviado em:</strong> ${dataEnvioFormatada}</p>
                <hr>
                
                <h3>Dados Pessoais:</h3>
                <p><strong>Tipo de Processo:</strong> ${data.tipo_processo}</p>
                <p><strong>Nome do Aluno:</strong> ${data.nome_aluno}</p>
                <p><strong>Data de Nasc.:</strong> ${data.data_nascimento}</p>
                <p><strong>Série Desejada:</strong> ${data.serie_desejada}</p>
                
                <hr>
                
                <h3>Documentos Anexados (Links)</h3>
                <p>
                    <strong>1. RG/Certidão:</strong> 
                    <a href="${data.documentos.url_rg}">BAIXAR RG/CERTIDÃO</a>
                </p>
                <p>
                    <strong>2. Histórico Escolar:</strong> 
                    <a href="${data.documentos.url_historico}">BAIXAR HISTÓRICO</a>
                </p>
                <p>
                    <strong>3. Comprovante de Residência:</strong> 
                    <a href="${data.documentos.url_comprovante_residencia}">BAIXAR RESIDÊNCIA</a>
                </p>
                <p>
                    <strong>4. Foto 3x4:</strong> 
                    <a href="${data.documentos.url_foto_3x4}">BAIXAR FOTO 3X4</a>
                </p>
                
                <hr>
                <p>
                    <strong>STATUS ATUAL:</strong> Pendente de Avaliação.
                </p>
                <p>
                    Para mudar o status para APROVADO ou REPROVADO, acesse o 
                    <a href="http://SEU-SITE-AQUI/admin">Painel Administrativo</a>.
                </p>
            `,
        };

        try {
            await transporter.sendMail(mailOptions);
            console.log(`E-mail de notificação de matrícula ${matriculaId} enviado.`);
            return null;
        } catch (error) {
            console.error('ERRO AO ENVIAR E-MAIL:', error);
            return null;
        }
    });