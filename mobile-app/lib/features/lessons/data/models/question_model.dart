import '../../domain/entities/question_entity.dart';

class QuestionModel extends QuestionEntity {
  const QuestionModel({
    required super.id,
    required super.lessonId,
    required super.type,
    required super.prompt,
    super.imageUrl,
    super.audioUrl,
    super.options,
    required super.correctAnswer,
    super.explanation,
    required super.orderIndex,
  });

  factory QuestionModel.fromFirestore(Map<String, dynamic> json, String id) {
    return QuestionModel(
      id: id,
      lessonId: json['lessonId'] as String,
      type: _questionTypeFromString(json['type'] as String),
      prompt: json['prompt'] as String,
      imageUrl: json['imageUrl'] as String?,
      audioUrl: json['audioUrl'] as String?,
      options: (json['options'] as List<dynamic>?)?.cast<String>() ?? [],
      correctAnswer: json['correctAnswer'] as String,
      explanation: json['explanation'] as String?,
      orderIndex: (json['orderIndex'] as num).toInt(),
    );
  }

  Map<String, dynamic> toFirestore() {
    return {
      'lessonId': lessonId,
      'type': _questionTypeToString(type),
      'prompt': prompt,
      'imageUrl': imageUrl,
      'audioUrl': audioUrl,
      'options': options,
      'correctAnswer': correctAnswer,
      'explanation': explanation,
      'orderIndex': orderIndex,
    };
  }

  static QuestionType _questionTypeFromString(String type) {
    switch (type) {
      case 'multiple_choice':
        return QuestionType.multipleChoice;
      case 'fill_in_the_blank':
        return QuestionType.fillInTheBlank;
      case 'matching':
        return QuestionType.matching;
      case 'translate':
        return QuestionType.translate;
      case 'listen_and_type':
        return QuestionType.listenAndType;
      case 'speak_and_record':
        return QuestionType.speakAndRecord;
      default:
        return QuestionType.multipleChoice;
    }
  }

  static String _questionTypeToString(QuestionType type) {
    switch (type) {
      case QuestionType.multipleChoice:
        return 'multiple_choice';
      case QuestionType.fillInTheBlank:
        return 'fill_in_the_blank';
      case QuestionType.matching:
        return 'matching';
      case QuestionType.translate:
        return 'translate';
      case QuestionType.listenAndType:
        return 'listen_and_type';
      case QuestionType.speakAndRecord:
        return 'speak_and_record';
    }
  }
}
