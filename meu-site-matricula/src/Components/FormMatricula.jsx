// src/components/FormMatricula.jsx (Versão com Matrícula/Rematrícula)

import React, { useState } from 'react';
import { db, storage } from '../config/firebaseConfig.js'; 
import { collection, addDoc } from 'firebase/firestore'; 
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; 

function FormMatricula() {
  const [nome, setNome] = useState('');
  const [serie, setSerie] = useState('');
  const [nascimento, setNascimento] = useState('');
  
  // NOVO ESTADO: Tipo de Matrícula/Rematrícula
  const [tipoMatricula, setTipoMatricula] = useState(''); 

  // ESTADOS EXPANDIDOS PARA DOCUMENTOS
  const [rgFile, setRgFile] = useState(null);
  const [historicoFile, setHistoricoFile] = useState(null);
  const [residenciaFile, setResidenciaFile] = useState(null); 
  const [foto3x4File, setFoto3x4File] = useState(null);     

  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  const matriculasCollectionRef = collection(db, "matriculas");

  // Função para fazer o upload de UM arquivo
  const uploadFile = async (file, nomeCampo) => {
    if (!file) return null;
    
    const fileName = `${Date.now()}_${file.name}`;
    const storageRef = ref(storage, `matriculas_documentos/${nome}/${nomeCampo}_${fileName}`);
    
    await uploadBytes(storageRef, file);
    
    return await getDownloadURL(storageRef);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setLoading(true);
    setMensagem(null);

    // VALIDAÇÃO EXPANDIDA
    if (!nome.trim() || !serie || !nascimento || !tipoMatricula || !rgFile || !historicoFile || !residenciaFile || !foto3x4File) {
        setMensagem({ type: 'error', text: 'Preencha todos os campos e anexe todos os documentos obrigatórios.' });
        setLoading(false);
        return;
    }

    try {
      // 1. UPLOAD DOS ARQUIVOS
      setMensagem({ type: 'info', text: 'Enviando documentos...' });
      
      const [rgUrl, historicoUrl, residenciaUrl, foto3x4Url] = await Promise.all([
          uploadFile(rgFile, 'rg'),
          uploadFile(historicoFile, 'historico'),
          uploadFile(residenciaFile, 'residencia'), 
          uploadFile(foto3x4File, 'foto3x4')        
      ]);

      // 2. SALVA O DOCUMENTO NO FIRESTORE com todas as URLs
      setMensagem({ type: 'info', text: 'Salvando dados da matrícula...' });

      await addDoc(matriculasCollectionRef, {
        // NOVO CAMPO SALVO
        tipo_processo: tipoMatricula, 
        
        nome_aluno: nome.trim(),
        serie_desejada: serie,
        data_nascimento: nascimento,
        status: "Pendente de Avaliação",
        data_envio: new Date(),
        documentos: { 
            url_rg: rgUrl,
            url_historico: historicoUrl,
            url_comprovante_residencia: residenciaUrl, 
            url_foto_3x4: foto3x4Url                 
        }
      });

      // 3. Limpa e exibe sucesso
      setNome(''); setSerie(''); setNascimento(''); setTipoMatricula('');
      setRgFile(null); setHistoricoFile(null); setResidenciaFile(null); setFoto3x4File(null);
      setMensagem({ type: 'success', text: 'Matrícula e documentos enviados com sucesso!' });

    } catch (error) {
      console.error("Erro no processo de matrícula:", error);
      setMensagem({ 
        type: 'error', 
        text: 'Erro no envio. Verifique as Regras de Segurança do Storage e do Firestore.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial' }}>
      <h1>Formulário de Matrícula</h1>
      <p>Preencha os dados e anexe os documentos.</p>

      {/* Área de Mensagens (Sucesso, Erro ou Info) */}
      {mensagem && (
        <div style={{ 
          color: mensagem.type === 'success' ? 'green' : mensagem.type === 'error' ? 'red' : 'blue', 
          border: `1px solid ${mensagem.type === 'success' ? 'green' : mensagem.type === 'error' ? 'red' : 'blue'}`,
          backgroundColor: mensagem.type === 'success' ? '#e6ffe6' : mensagem.type === 'error' ? '#ffe6e6' : '#e6f0ff',
          padding: '10px',
          marginBottom: '15px'
        }}>
          {mensagem.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        
        {/* NOVO CAMPO: MATRÍCULA OU REMATRÍCULA */}
        <label style={labelStyle}>Tipo de Processo:</label>
        <select
          value={tipoMatricula}
          onChange={(e) => setTipoMatricula(e.target.value)}
          required
          style={inputStyle}
        >
          <option value="">Selecione o Tipo</option>
          <option value="Matricula">Matrícula (Aluno Novo)</option>
          <option value="Rematricula">Rematrícula (Aluno Atual)</option>
        </select>
        {/* FIM DO NOVO CAMPO */}

        {/* CAMPOS TEXTUAIS */}
        <label style={labelStyle}>Nome Completo do Aluno:</label>
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
          style={inputStyle}
        />

        <label style={labelStyle}>Série Desejada:</label>
        <select
          value={serie}
          onChange={(e) => setSerie(e.target.value)}
          required
          style={inputStyle}
        >
          <option value="">Selecione a Série</option>
          {/* SÉRIES EXPANDIDAS */}
          <optgroup label="Ensino Fundamental I">
            <option value="1EF">1º Ano Ensino Fundamental</option>
            <option value="2EF">2º Ano Ensino Fundamental</option>
            <option value="3EF">3º Ano Ensino Fundamental</option>
            <option value="4EF">4º Ano Ensino Fundamental</option>
            <option value="5EF">5º Ano Ensino Fundamental</option>
          </optgroup>
          <optgroup label="Ensino Fundamental II">
            <option value="6EF">6º Ano Ensino Fundamental</option>
            <option value="7EF">7º Ano Ensino Fundamental</option>
            <option value="8EF">8º Ano Ensino Fundamental</option>
            <option value="9EF">9º Ano Ensino Fundamental</option>
          </optgroup>
          <optgroup label="Ensino Médio">
            <option value="1EM">1º Ano Ensino Médio</option>
            <option value="2EM">2º Ano Ensino Médio</option>
            <option value="3EM">3º Ano Ensino Médio</option>
          </optgroup>
        </select>

        <label style={labelStyle}>Data de Nascimento:</label>
        <input
          type="date"
          value={nascimento}
          onChange={(e) => setNascimento(e.target.value)}
          required
          style={inputStyle}
        />
        
        {/* CAMPOS DE UPLOAD EXPANDIDOS */}
        <hr style={{margin: '30px 0', borderTop: '1px solid #ccc'}} />

        <h2 style={{fontSize: '1.2em'}}>Anexar Documentos</h2>
        
        <label style={labelStyle}>1. Cópia do RG ou Certidão de Nascimento (.pdf, .jpg, .png):</label>
        <input
          type="file"
          accept=".pdf,.jpg,.png"
          onChange={(e) => setRgFile(e.target.files[0])}
          required
          style={fileInputStyle}
        />
        {rgFile && <p style={{fontSize: '0.9em', color: 'gray'}}>Arquivo selecionado: {rgFile.name}</p>}


        <label style={labelStyle}>2. Histórico Escolar ou Declaração de Transferência (.pdf, .jpg, .png):</label>
        <input
          type="file"
          accept=".pdf,.jpg,.png"
          onChange={(e) => setHistoricoFile(e.target.files[0])}
          required
          style={fileInputStyle}
        />
        {historicoFile && <p style={{fontSize: '0.9em', color: 'gray'}}>Arquivo selecionado: {historicoFile.name}</p>}

        
        <label style={labelStyle}>3. Comprovante de Residência Atualizado (.pdf, .jpg, .png):</label> 
        <input
          type="file"
          accept=".pdf,.jpg,.png"
          onChange={(e) => setResidenciaFile(e.target.files[0])}
          required
          style={fileInputStyle}
        />
        {residenciaFile && <p style={{fontSize: '0.9em', color: 'gray'}}>Arquivo selecionado: {residenciaFile.name}</p>}


        <label style={labelStyle}>4. Foto 3x4 Recente (.jpg, .png):</label>
        <input
          type="file"
          accept=".jpg,.png"
          onChange={(e) => setFoto3x4File(e.target.files[0])}
          required
          style={fileInputStyle}
        />
        {foto3x4File && <p style={{fontSize: '0.9em', color: 'gray'}}>Arquivo selecionado: {foto3x4File.name}</p>}


        <button 
          type="submit" 
          disabled={loading}
          style={buttonStyle}
        >
          {loading ? mensagem.text || 'Processando...' : 'Finalizar e Enviar Matrícula'}
        </button>
      </form>
    </div>
  );
}

// Estilos auxiliares
const labelStyle = { display: 'block', margin: '10px 0 5px 0', fontWeight: 'bold' };
const inputStyle = { width: '100%', padding: '10px', margin: '5px 0 15px 0', border: '1px solid #ccc', boxSizing: 'border-box' };
const fileInputStyle = {...inputStyle, border: 'none'};
const buttonStyle = {
    width: '100%', 
    padding: '12px', 
    backgroundColor: '#007BFF', 
    color: 'white', 
    border: 'none', 
    cursor: 'pointer',
    marginTop: '20px'
};

export default FormMatricula;