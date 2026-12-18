import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:dio/dio.dart';
import '../../domain/entities/language_entity.dart';
import '../../domain/entities/lesson_entity.dart';
import '../../domain/entities/level_entity.dart';
import '../../domain/entities/unit_entity.dart';
import '../../domain/entities/question_entity.dart';
import '../../domain/entities/progress_entity.dart';
import '../../domain/repositories/lesson_repository.dart';
import '../models/language_model.dart';
import '../models/lesson_model.dart';
import '../models/level_model.dart';
import '../models/unit_model.dart';
import '../models/question_model.dart';
import '../models/progress_model.dart';

class LessonRepositoryImpl implements LessonRepository {
  final FirebaseFirestore _firestore;
  final Dio _dio;

  LessonRepositoryImpl({
    required FirebaseFirestore firestore,
    required Dio dio,
  })  : _firestore = firestore,
        _dio = dio;

  @override
  Future<List<LanguageEntity>> getLanguages() async {
    final snapshot = await _firestore
        .collection('languages')
        .where('isActive', isEqualTo: true)
        .get();

    return snapshot.docs
        .map((doc) => LanguageModel.fromFirestore(doc.data(), doc.id))
        .toList();
  }

  @override
  Future<List<LevelEntity>> getLevelsByLanguage(String languageId) async {
    final snapshot = await _firestore
        .collection('levels')
        .where('languageId', isEqualTo: languageId)
        .orderBy('orderIndex')
        .get();

    return snapshot.docs
        .map((doc) => LevelModel.fromFirestore(doc.data(), doc.id))
        .toList();
  }

  @override
  Future<List<UnitEntity>> getUnitsByLevel(String levelId) async {
    final snapshot = await _firestore
        .collection('units')
        .where('levelId', isEqualTo: levelId)
        .orderBy('orderIndex')
        .get();

    return snapshot.docs
        .map((doc) => UnitModel.fromFirestore(doc.data(), doc.id))
        .toList();
  }

  @override
  Future<List<LessonEntity>> getLessonsByUnit(String unitId) async {
    final snapshot = await _firestore
        .collection('lessons')
        .where('unitId', isEqualTo: unitId)
        .where('status', isEqualTo: 'published')
        .orderBy('orderIndex')
        .get();

    return snapshot.docs
        .map((doc) => LessonModel.fromFirestore(doc.data(), doc.id))
        .toList();
  }

  @override
  Future<LessonEntity> getLessonById(String lessonId) async {
    final doc = await _firestore.collection('lessons').doc(lessonId).get();

    if (!doc.exists) {
      throw Exception('Lesson not found');
    }

    return LessonModel.fromFirestore(doc.data()!, doc.id);
  }

  @override
  Future<List<QuestionEntity>> getQuestionsByLesson(String lessonId) async {
    final snapshot = await _firestore
        .collection('questions')
        .where('lessonId', isEqualTo: lessonId)
        .orderBy('orderIndex')
        .get();

    return snapshot.docs
        .map((doc) => QuestionModel.fromFirestore(doc.data(), doc.id))
        .toList();
  }

  @override
  Future<Map<String, dynamic>> completeLesson({
    required String lessonId,
    required int score,
    required int timeSpent,
    required List<Map<String, dynamic>> answers,
  }) async {
    try {
      final response = await _dio.post(
        '/api/lessons/complete',
        data: {
          'lessonId': lessonId,
          'score': score,
          'timeSpent': timeSpent,
          'answers': answers,
        },
      );

      return response.data['data'] as Map<String, dynamic>;
    } catch (e) {
      if (e is DioException) {
        throw Exception(e.response?.data['message'] ?? 'Failed to complete lesson');
      }
      rethrow;
    }
  }

  @override
  Future<ProgressEntity?> getLessonProgress(String userId, String lessonId) async {
    final snapshot = await _firestore
        .collection('userProgress')
        .where('userId', isEqualTo: userId)
        .where('lessonId', isEqualTo: lessonId)
        .orderBy('completedAt', descending: true)
        .limit(1)
        .get();

    if (snapshot.docs.isEmpty) return null;

    return ProgressModel.fromFirestore(
      snapshot.docs.first.data(),
      snapshot.docs.first.id,
    );
  }

  @override
  Future<bool> isContentUnlocked(String userId, String contentId) async {
    final snapshot = await _firestore
        .collection('unlockedContent')
        .where('userId', isEqualTo: userId)
        .where('contentId', isEqualTo: contentId)
        .limit(1)
        .get();

    return snapshot.docs.isNotEmpty;
  }
}
