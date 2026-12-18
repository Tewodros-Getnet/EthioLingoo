import '../../domain/entities/level_entity.dart';

class LevelModel extends LevelEntity {
  const LevelModel({
    required super.id,
    required super.name,
    required super.code,
    super.description,
    required super.languageId,
    required super.orderIndex,
    super.iconUrl,
    super.color,
  });

  factory LevelModel.fromFirestore(Map<String, dynamic> json, String id) {
    return LevelModel(
      id: id,
      name: json['name'] as String,
      code: json['code'] as String,
      description: json['description'] as String?,
      languageId: json['languageId'] as String,
      orderIndex: (json['orderIndex'] as num).toInt(),
      iconUrl: json['iconUrl'] as String?,
      color: json['color'] as String? ?? '#58CC02',
    );
  }

  Map<String, dynamic> toFirestore() {
    return {
      'name': name,
      'code': code,
      'description': description,
      'languageId': languageId,
      'orderIndex': orderIndex,
      'iconUrl': iconUrl,
      'color': color,
    };
  }
}
