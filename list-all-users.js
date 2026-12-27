const admin = require('firebase-admin');
const serviceAccount = require('./backend/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function listAllUsers() {
  try {
    console.log('\n📋 Firebase Auth Users:\n');
    
    const listUsersResult = await admin.auth().listUsers();
    
    if (listUsersResult.users.length === 0) {
      console.log('No users found in Firebase Auth');
    } else {
      for (const user of listUsersResult.users) {
        console.log('-----------------------------------');
        console.log('Email:', user.email);
        console.log('UID:', user.uid);
        console.log('Display Name:', user.displayName || '(none)');
        console.log('Created:', new Date(user.metadata.creationTime).toLocaleString());
        
        // Check if has admin role
        const roleDoc = await db.collection('adminRoles').doc(user.uid).get();
        if (roleDoc.exists) {
          const roleData = roleDoc.data();
          console.log('✅ Role:', roleData.roleName, '- Active:', roleData.isActive);
        } else {
          console.log('❌ No admin role');
        }
      }
      console.log('-----------------------------------');
      console.log(`\nTotal users: ${listUsersResult.users.length}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

listAllUsers();
