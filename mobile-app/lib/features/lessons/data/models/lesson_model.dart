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
      description: json['description'] as String?,
      unitId: json['unitId'] as String,
      levelId: json['levelId'] as String,
      languageId: json['languageId'] as String,
      orderIndex: (json['orderIndex'] as num).toInt(),
      xpReward: (json['xpReward'] as num?)?.toInt() ?? 10,
      iconUrl: json['iconUrl'] as String?,
      status: json['status'] as String? ?? 'published',
      estimatedDuration: (json['estimatedDuration'] as num?)?.toInt() ?? 5,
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
