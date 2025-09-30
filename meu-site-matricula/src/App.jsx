// src/App.jsx

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// IMPORTANTE: O caminho './components/' está correto se eles estão dentro da pasta src/components/
import Login from './components/Login';
import FormMatricula from './components/FormMatricula'; 
import AdminDashboard from './components/AdminDashboard'; 

function App() {
  return (
    // O Router envolve toda a aplicação
    <Router>
      <div className="App">
        <Routes>
          
          {/* Rota Inicial: Login */}
          <Route path="/" element={<Login />} /> 
          
          {/* Rota para o Formulário de Matrícula (após o registro) */}
          <Route path="/matricula" element={<FormMatricula />} />
          
          {/* Rota para o Painel Administrativo */}
          <Route path="/admin" element={<AdminDashboard />} />

          {/* Rota 404 */}
          <Route path="*" element={<h1>404 | Página Não Encontrada</h1>} />

        </Routes>
      </div>
    </Router>
  )
}

export default App;