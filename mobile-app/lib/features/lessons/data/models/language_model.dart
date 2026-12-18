import '../../domain/entities/language_entity.dart';

class LanguageModel extends LanguageEntity {
  const LanguageModel({
    required super.id,
    required super.name,
    required super.code,
    required super.flag,
    super.description,
    super.totalLevels,
    super.isActive,
  });

  factory LanguageModel.fromFirestore(Map<String, dynamic> json, String id) {
    return LanguageModel(
      id: id,
      name: json['name'] as String,
      code: json['code'] as String,
      flag: json['flag'] as String,
      description: json['description'] as String?,
      totalLevels: (json['totalLevels'] as num?)?.toInt() ?? 0,
      isActive: json['isActive'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toFirestore() {
    return {
      'name': name,
      'code': code,
      'flag': flag,
      'description': description,
      'totalLevels': totalLevels,
      'isActive': isActive,
    };
  }
}
