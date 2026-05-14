
import { doc, updateDoc } from 'firebase/firestore';
import { db } from './lib/firebase.js';

async function promoteUser() {
  const uid = "rL0UBfn2xjgd0IkKqmz6EDXmWEv1"; // Tu UID detectado en logs
  const userRef = doc(db, 'users', uid);
  try {
    await updateDoc(userRef, { 
      role: 'board',
      area: 'Dirección',
      team: 'Junta de Gobierno'
    });
    console.log("¡Usuario ascendido a Junta de Gobierno con éxito!");
  } catch (e) {
    console.error("Error al ascender usuario:", e);
  }
}

promoteUser();
