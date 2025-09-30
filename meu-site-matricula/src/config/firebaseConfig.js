// src/config/firebaseConfig.js

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth'; 
import { getFirestore } from 'firebase/firestore'; 
import { getStorage } from 'firebase/storage'; // NECESSÁRIO PARA O UPLOAD DE DOCUMENTOS

const firebaseConfig = {
  // SUA CHAVE DE API CORRETA:
  apiKey: "AIzaSyD1Ko48cz-ffJyR81aWoo_xGYOD7STMuhc", 
  
  // COLOQUE SEUS OUTROS VALORES AQUI (VERIFIQUE NOVAMENTE):
  authDomain: "SEU_AUTHDOMAIN_AQUI", 
  projectId: "SEU_PROJECT_ID_AQUI", 
  storageBucket: "SEU_STORAGE_BUCKET_AQUI",
  messagingSenderId: "SEU_MESSAGING_SENDER_ID_AQUI",
  appId: "SEU_APP_ID_AQUI"
};

// Inicializa o Firebase APENAS se ele ainda não foi inicializado.
// Isso resolve o erro 'app/duplicate-app'
const app = !getApps().length 
  ? initializeApp(firebaseConfig)
  : getApp(); 

// Exporta as funcionalidades:
export const auth = getAuth(app);    // Para Login/Registro
export const db = getFirestore(app); // Para salvar a Matrícula (Firestore)
export const storage = getStorage(app); // Para upload de Documentos (Storage)