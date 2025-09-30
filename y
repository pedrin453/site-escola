rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      // Aberto para testes
      allow read, write: if true;
    }
  }
}