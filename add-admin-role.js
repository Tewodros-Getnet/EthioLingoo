const admin = require('firebase-admin');
const serviceAccount = require('./backend/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function addAdminRole(email, roleName) {
  try {
    console.log('\n🔍 Looking up user:', email);
    
    // Get user from Firebase Auth
    const userRecord = await admin.auth().getUserByEmail(email);
    console.log('✅ User found');
    console.log('   UID:', userRecord.uid);
    
    // Add/update adminRoles document
    await db.collection('adminRoles').doc(userRecord.uid).set({
      roleName: roleName,
      isActive: true,
      email: userRecord.email,
      name: userRecord.displayName || email.split('@')[0],
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    
    console.log('\n✅ Admin role added successfully!');
    console.log('   Role:', roleName);
    console.log('   Active: true');
    console.log('\n🎉 User can now access the dashboard with', roleName, 'privileges');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
  
  process.exit(0);
}

const email = process.argv[2];
const roleName = process.argv[3] || 'contentManager';

if (!email) {
  console.log('\nUsage: node add-admin-role.js <email> <role>');
  console.log('\nRoles:');
  console.log('  - superAdmin    (full access)');
  console.log('  - contentManager (create/edit content)');
  console.log('\nExample:');
  console.log('  node add-admin-role.js user@example.com superAdmin');
  process.exit(1);
}

if (!['superAdmin', 'contentManager'].includes(roleName)) {
  console.error('❌ Invalid role. Use "superAdmin" or "contentManager"');
  process.exit(1);
}

addAdminRole(email, roleName);
