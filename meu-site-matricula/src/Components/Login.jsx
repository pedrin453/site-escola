import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// Mantenha apenas as FUNÇÕES do Firebase Auth, e NÃO a variável 'auth'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'; 

// Importa a variável 'auth' apenas do seu arquivo de configuração
import { auth } from '../config/firebaseConfig.js';

function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Função para Novo Registro (Matrícula Inicial)
  // Agora só implementamos o Registro para focar no fluxo do novo aluno
  const handleRegistro = async (e) => {
    // Evita que a página recarregue ao clicar no botão
    e.preventDefault(); 
    
    setLoading(true);
    setErro(null);

    // Validação básica do lado do cliente
    if (!email || !senha || senha.length < 6) {
      setErro("Preencha e-mail e senha (mínimo de 6 caracteres).");
      setLoading(false);
      return;
    }

    try {
      // 1. Cria o usuário no Firebase Authentication
      await createUserWithEmailAndPassword(auth, email, senha);
      
      alert('Conta criada com sucesso! Prossiga com o formulário de Matrícula.');
      
      // 2. Redireciona para o formulário de matrícula
      navigate('/matricula'); 
      
    } catch (error) {
      // 3. Trata erros específicos do Firebase
      console.error("Erro no registro:", error.code, error.message);
      
      if (error.code === 'auth/email-already-in-use') {
        setErro("Este e-mail já está cadastrado. Tente entrar.");
      } else if (error.code === 'auth/weak-password') {
         setErro("A senha deve ter pelo menos 6 caracteres.");
      } else {
        setErro("Erro no registro. Tente novamente mais tarde.");
      }
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <h2>Acesso à Matrícula Escolar</h2>
      
      {erro && <p style={{ color: 'red', border: '1px solid red', padding: '10px' }}>{erro}</p>}
      
      <form onSubmit={handleRegistro}>
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '10px', margin: '5px 0' }}
          />
          <br />
          <input
            type="password"
            placeholder="Senha (mínimo 6 caracteres)"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            style={{ width: '100%', padding: '10px', margin: '5px 0' }}
          />
          <br />
          
          <p>Novo aluno/responsável? Crie sua conta:</p>
          <button 
            type="submit" 
            disabled={loading}
            style={{ width: '100%', padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer' }}
          >
            {loading ? 'Criando...' : 'Criar Conta e Iniciar Matrícula'}
          </button>
      </form>
      
      <p style={{ marginTop: '20px' }}>Já tem conta? (Funcionalidade de Login virá em breve)</p>
      {/* Botão temporário sem função de login */}
      <button 
        disabled 
        style={{ width: '100%', padding: '10px', backgroundColor: '#ccc', color: 'white', border: 'none' }}
      >
        Entrar (Desativado)
      </button>
    </div>
  );
}

export default Login;