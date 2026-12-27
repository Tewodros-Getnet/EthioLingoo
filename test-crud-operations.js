const admin = require('firebase-admin');
const serviceAccount = require('./backend/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function testCRUD() {
  console.log('\n🧪 Testing CRUD Operations...\n');

  try {
    // Test 1: Create Language
    console.log('1️⃣  Testing Language Creation...');
    const langRef = await db.collection('languages').add({
      languageId: `test_${Date.now()}`,
      name: 'Test Language',
      code: 'am',
      isActive: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('✅ Language created:', langRef.id);

    // Test 2: Read Language
    const langDoc = await langRef.get();
    console.log('✅ Language read:', langDoc.data().name);

    // Test 3: Update Language
    await langRef.update({
      name: 'Updated Test Language',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('✅ Language updated');

    // Test 4: Delete Language
    await langRef.delete();
    console.log('✅ Language deleted\n');

    // Test 5: Create Level
    console.log('2️⃣  Testing Level Creation...');
    const levelRef = await db.collection('levels').add({
      levelId: `test_level_${Date.now()}`,
      languageId: 'test_lang',
      name: 'Test Level',
      sequence: 1,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('✅ Level created:', levelRef.id);
    await levelRef.delete();
    console.log('✅ Level deleted\n');

    // Test 6: Create Unit
    console.log('3️⃣  Testing Unit Creation...');
    const unitRef = await db.collection('units').add({
      unitId: `test_unit_${Date.now()}`,
      levelId: 'test_level',
      title: 'Test Unit',
      sequence: 1,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('✅ Unit created:', unitRef.id);
    await unitRef.delete();
    console.log('✅ Unit deleted\n');

    // Test 7: Create Lesson
    console.log('4️⃣  Testing Lesson Creation...');
    const lessonRef = await db.collection('lessons').add({
      lessonId: `test_lesson_${Date.now()}`,
      unitId: 'test_unit',
      title: 'Test Lesson',
      explanation: 'Test explanation',
      status: 'draft',
      version: 1,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('✅ Lesson created:', lessonRef.id);
    await lessonRef.delete();
    console.log('✅ Lesson deleted\n');

    // Test 8: Create Exercise
    console.log('5️⃣  Testing Exercise Creation...');
    const exerciseRef = await db.collection('exercises').add({
      exerciseId: `test_exercise_${Date.now()}`,
      lessonId: 'test_lesson',
      type: 'multipleChoice',
      prompt: 'Test question?',
      options: ['A', 'B', 'C', 'D'],
      answerData: { correctIndex: 0 },
      sequence: 1,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('✅ Exercise created:', exerciseRef.id);
    await exerciseRef.delete();
    console.log('✅ Exercise deleted\n');

    console.log('🎉 All CRUD operations successful!\n');
    console.log('📝 Summary:');
    console.log('   - Firebase connection: ✅ Working');
    console.log('   - Admin permissions: ✅ Working');
    console.log('   - All collections: ✅ Writable');
    console.log('\n💡 If dashboard still fails, the issue is likely:');
    console.log('   1. User not signed in');
    console.log('   2. User missing adminRoles document');
    console.log('   3. Browser blocking Firebase requests');
    console.log('   4. Check browser console for exact error\n');

  } catch (error) {
    console.error('\n❌ CRUD Test Failed:', error.message);
  }

  process.exit(0);
}

testCRUD();
