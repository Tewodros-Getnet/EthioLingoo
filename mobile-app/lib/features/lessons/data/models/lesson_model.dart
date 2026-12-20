import '../../domain/entities/lesson_entity.dart';

class LessonModel extends LessonEntity {
  const LessonModel({
    required super.id,
    required super.title,
    super.description,
    required super.unitId,
    required super.levelId,
    required super.languageId,
    required super.orderIndex,
    super.xpReward,
    super.iconUrl,
    super.status,
    super.estimatedDuration,
  });

  factory LessonModel.fromFirestore(Map<String, dynamic> json, String id) {
    return LessonModel(
      id: id,
      title: json['title'] as String,
      description: json['explanation'] as String?, // Maps to 'explanation' in our schema
      unitId: json['unitId'] as String,
      levelId: '', // Not directly stored in lesson, fetch from unit
      languageId: '', // Not directly stored in lesson, fetch from level
      orderIndex: 0, // Not in current schema
      xpReward: 10, // Default, could be calculated
      iconUrl: null,
      status: json['status'] as String? ?? 'published',
      estimatedDuration: 5, // Default
    );
  }

  Map<String, dynamic> toFirestore() {
    return {
      'title': title,
      'description': description,
      'unitId': unitId,
      'levelId': levelId,
      'languageId': languageId,
      'orderIndex': orderIndex,
      'xpReward': xpReward,
      'iconUrl': iconUrl,
      'status': status,
      'estimatedDuration': estimatedDuration,
    };
  }
}
