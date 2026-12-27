const admin = require('firebase-admin');
const serviceAccount = require('./backend/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function checkUser(email) {
  try {
    console.log('\n🔍 Checking user:', email);
    
    // Get user from Firebase Auth
    const userRecord = await admin.auth().getUserByEmail(email);
    console.log('✅ User found in Firebase Auth');
    console.log('   UID:', userRecord.uid);
    console.log('   Email:', userRecord.email);
    
    // Check adminRoles collection
    const roleDoc = await db.collection('adminRoles').doc(userRecord.uid).get();
    
    if (roleDoc.exists) {
      const roleData = roleDoc.data();
      console.log('\n✅ Admin role found:');
      console.log('   Role:', roleData.roleName);
      console.log('   Active:', roleData.isActive);
      console.log('   Email:', roleData.email);
    } else {
      console.log('\n❌ NO ADMIN ROLE FOUND!');
      console.log('\n📋 To fix this, run:');
      console.log(`   node add-admin-role.js ${email} superAdmin`);
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
  
  process.exit(0);
}

const email = process.argv[2];
if (!email) {
  console.log('Usage: node check-user-role.js <email>');
  process.exit(1);
}

checkUser(email);
