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
    // Handle answerData field from Firestore schema
    final answerData = json['answerData'] as Map<String, dynamic>?;
    String correctAnswer = '';
    
    if (answerData != null) {
      if (answerData.containsKey('correctIndex')) {
        // Multiple choice - get answer from options array
        final correctIndex = answerData['correctIndex'] as int;
        final options = (json['options'] as List<dynamic>?)?.cast<String>() ?? [];
        correctAnswer = options.isNotEmpty && correctIndex < options.length 
            ? options[correctIndex] 
            : '';
      } else if (answerData.containsKey('correctAnswer')) {
        correctAnswer = answerData['correctAnswer'] as String;
      }
    }
    
    return QuestionModel(
      id: id,
      lessonId: json['lessonId'] as String,
      type: _questionTypeFromString(json['type'] as String),
      prompt: json['prompt'] as String,
      imageUrl: null, // Not in current schema
      audioUrl: json['audioAssetId'] as String?, // Maps to audioAssetId
      options: (json['options'] as List<dynamic>?)?.cast<String>() ?? [],
      correctAnswer: correctAnswer,
      explanation: null, // Not in current schema
      orderIndex: (json['sequence'] as num?)?.toInt() ?? 0, // Maps to sequence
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
    switch (type.toLowerCase()) {
      case 'multiplechoice':
        return QuestionType.multipleChoice;
      case 'translation':
        return QuestionType.translate;
      case 'listening':
        return QuestionType.listenAndType;
      case 'matching':
        return QuestionType.matching;
      case 'sentencebuilder':
        return QuestionType.fillInTheBlank; // Map to closest type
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
