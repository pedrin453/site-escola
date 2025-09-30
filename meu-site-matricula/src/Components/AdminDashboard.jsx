// src/components/AdminDashboard.jsx

import React, { useState, useEffect } from 'react';
import { db } from '../config/firebaseConfig.js';
import { 
    collection, 
    getDocs, 
    updateDoc, // Função para APROVAR/REPROVAR
    doc, 
    orderBy, 
    query 
} from 'firebase/firestore'; 

function AdminDashboard() {
    const [matriculas, setMatriculas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const matriculasCollectionRef = collection(db, "matriculas");

    // Função para buscar os dados no Firestore
    const getMatriculas = async () => {
        setLoading(true);
        setError(null);
        try {
            // Busca todas as matrículas, ordenando pelas mais recentes
            const q = query(matriculasCollectionRef, orderBy("data_envio", "desc"));
            const data = await getDocs(q);
            
            const listaMatriculas = data.docs.map(doc => ({
                ...doc.data(), 
                id: doc.id,
                // Formata o timestamp para exibição
                data_envio_formatada: doc.data().data_envio ? 
                    doc.data().data_envio.toDate().toLocaleDateString('pt-BR') : 'N/A'
            }));
            
            setMatriculas(listaMatriculas);
        } catch (err) {
            console.error("Erro ao buscar matrículas:", err);
            setError("Não foi possível carregar as matrículas. Verifique a conexão com o Firestore.");
        } finally {
            setLoading(false);
        }
    };

    // Função para Aprovar ou Reprovar uma matrícula
    const updateStatus = async (id, novoStatus) => {
        const matriculaDoc = doc(db, "matriculas", id);
        try {
            await updateDoc(matriculaDoc, {
                status: novoStatus,
                data_avaliacao: new Date() // Adiciona a data da avaliação
            });
            
            // Atualiza o estado local para refletir a mudança na interface
            setMatriculas(prev => prev.map(m => 
                m.id === id ? { ...m, status: novoStatus } : m
            ));
            alert(`Matrícula ${id.substring(0, 4)}... atualizada para: ${novoStatus}`);

        } catch (error) {
            console.error("Erro ao atualizar status:", error);
            alert("Erro ao atualizar o status. Tente novamente.");
        }
    };

    // Carrega as matrículas na montagem do componente
    useEffect(() => {
        getMatriculas();
    }, []);


    if (loading) {
        return <div style={{padding: '20px'}}>Carregando lista de matrículas...</div>;
    }
    if (error) {
        return <div style={{padding: '20px', color: 'red'}}>{error}</div>;
    }

    // Filtra apenas as pendentes para o contador
    const pendentes = matriculas.filter(m => m.status === 'Pendente de Avaliação').length;

    return (
        <div style={containerStyle}>
            <h1>Painel Administrativo - Matrículas</h1>
            <p style={{fontSize: '1.1em'}}>
                Total de Matrículas Pendentes: 
                <span style={{color: 'red', fontWeight: 'bold'}}> {pendentes}</span>
            </p>

            {matriculas.length === 0 ? (
                <p>Nenhuma matrícula encontrada no momento.</p>
            ) : (
                <table style={tableStyle}>
                    <thead>
                        <tr style={{ backgroundColor: '#f2f2f2' }}>
                            <th style={thStyle}>Nome do Aluno</th>
                            <th style={thStyle}>Série Desejada</th>
                            <th style={thStyle}>Data de Nasc.</th>
                            <th style={thStyle}>Status</th>
                            <th style={thStyle}>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {matriculas.map((m) => (
                            <tr key={m.id} style={{ borderBottom: '1px solid #ddd' }}>
                                <td style={tdStyle}>{m.nome_aluno || 'N/A'}</td>
                                <td style={tdStyle}>{m.serie_desejada || 'N/A'}</td>
                                <td style={tdStyle}>{m.data_nascimento}</td>
                                <td style={{ ...tdStyle, color: m.status === 'Aprovado' ? 'green' : m.status === 'Reprovado' ? 'red' : 'orange' }}>
                                    {m.status}
                                </td>
                                <td style={tdStyle}>
                                    {m.status === 'Pendente de Avaliação' && (
                                        <>
                                            <button 
                                                onClick={() => updateStatus(m.id, 'Aprovado')}
                                                style={{...buttonStyle, backgroundColor: '#4CAF50'}}
                                            >
                                                Aprovar
                                            </button>
                                            <button 
                                                onClick={() => updateStatus(m.id, 'Reprovado')}
                                                style={{...buttonStyle, backgroundColor: '#f44336'}}
                                            >
                                                Reprovar
                                            </button>
                                        </>
                                    )}
                                    {m.status !== 'Pendente de Avaliação' && <span>Avaliador</span>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

// Estilos de Tabela para melhor visualização
const containerStyle = { padding: '20px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'Arial' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '15px' };
const thStyle = { padding: '12px', textAlign: 'left', border: '1px solid #ccc' };
const tdStyle = { padding: '10px', border: '1px solid #ccc' };
const buttonStyle = {
    padding: '8px 12px',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginRight: '8px',
    fontSize: '0.9em'
};

export default AdminDashboard;