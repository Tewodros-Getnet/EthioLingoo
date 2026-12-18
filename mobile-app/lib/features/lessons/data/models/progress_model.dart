import '../../domain/entities/progress_entity.dart';

class ProgressModel extends ProgressEntity {
  const ProgressModel({
    required super.id,
    required super.userId,
    required super.lessonId,
    required super.unitId,
    required super.levelId,
    required super.languageId,
    required super.status,
    required super.score,
    required super.xpEarned,
    required super.timeSpent,
    required super.completedAt,
    super.isFirstCompletion,
  });

  factory ProgressModel.fromFirestore(Map<String, dynamic> json, String id) {
    return ProgressModel(
      id: id,
      userId: json['userId'] as String,
      lessonId: json['lessonId'] as String,
      unitId: json['unitId'] as String,
      levelId: json['levelId'] as String,
      languageId: json['languageId'] as String,
      status: json['status'] as String,
      score: (json['score'] as num).toInt(),
      xpEarned: (json['xpEarned'] as num).toInt(),
      timeSpent: (json['timeSpent'] as num).toInt(),
      completedAt: DateTime.parse(json['completedAt'] as String),
      isFirstCompletion: json['isFirstCompletion'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toFirestore() {
    return {
      'userId': userId,
      'lessonId': lessonId,
      'unitId': unitId,
      'levelId': levelId,
      'languageId': languageId,
      'status': status,
      'score': score,
      'xpEarned': xpEarned,
      'timeSpent': timeSpent,
      'completedAt': completedAt.toIso8601String(),
      'isFirstCompletion': isFirstCompletion,
    };
  }
}
