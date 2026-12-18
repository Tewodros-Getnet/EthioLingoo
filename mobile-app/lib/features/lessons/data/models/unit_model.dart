import '../../domain/entities/unit_entity.dart';

class UnitModel extends UnitEntity {
  const UnitModel({
    required super.id,
    required super.title,
    super.description,
    required super.levelId,
    required super.languageId,
    required super.orderIndex,
    super.iconUrl,
    super.totalLessons,
  });

  factory UnitModel.fromFirestore(Map<String, dynamic> json, String id) {
    return UnitModel(
      id: id,
      title: json['title'] as String,
      description: json['description'] as String?,
      levelId: json['levelId'] as String,
      languageId: json['languageId'] as String,
      orderIndex: (json['orderIndex'] as num).toInt(),
      iconUrl: json['iconUrl'] as String?,
      totalLessons: (json['totalLessons'] as num?)?.toInt() ?? 0,
    );
  }

  Map<String, dynamic> toFirestore() {
    return {
      'title': title,
      'description': description,
      'levelId': levelId,
      'languageId': languageId,
      'orderIndex': orderIndex,
      'iconUrl': iconUrl,
      'totalLessons': totalLessons,
    };
  }
}
