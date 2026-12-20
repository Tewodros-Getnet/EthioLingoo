import OpenAI from 'openai';

interface TranslationCheckRequest {
  userAnswer: string;
  correctAnswer: string;
  sourceLanguage: string;
  targetLanguage: string;
  questionContext?: string;
}

interface TranslationCheckResult {
  isCorrect: boolean;
  score: number; // 0-100
  feedback: string;
  suggestions?: string[];
}

export class AITranslationCheckerService {
  private openai: OpenAI;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not configured');
    }
    this.openai = new OpenAI({ apiKey });
  }

  async checkTranslation(request: TranslationCheckRequest): Promise<TranslationCheckResult> {
    try {
      const prompt = `You are an expert language teacher evaluating a student's translation.

**Translation Task:**
Source Language: ${request.sourceLanguage}
Target Language: ${request.targetLanguage}
${request.questionContext ? `Context: ${request.questionContext}` : ''}

**Expected Answer:** ${request.correctAnswer}
**Student's Answer:** ${request.userAnswer}

**Evaluation Criteria:**
1. Exact match = 100% (perfect)
2. Minor typos or spelling errors = 85-95% (accept as correct)
3. Synonyms or alternative valid translations = 80-100% (accept as correct)
4. Different word order but same meaning = 75-90% (accept as correct)
5. Partial meaning preserved = 50-75% (incorrect but partial credit)
6. Wrong meaning or unrelated = 0-40% (incorrect)

**Instructions:**
- Be lenient with typos and spelling variations
- Accept culturally appropriate alternatives
- Consider that for Ethiopian languages (Amharic/Afaan Oromo), there may be multiple valid translations
- For Amharic, ignore minor diacritical mark differences if meaning is clear
- Threshold: Score >= 75 = CORRECT, Score < 75 = INCORRECT

Return ONLY valid JSON (no markdown):
{
  "isCorrect": true or false,
  "score": 0-100,
  "feedback": "Brief explanation of the evaluation",
  "suggestions": ["Alternative correct answer 1", "Alternative correct answer 2"] (optional, only if incorrect)
}`;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a fair and encouraging language teacher. Be lenient with minor errors but accurate in semantic evaluation. Always return valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 500,
      });

      const responseText = completion.choices[0].message.content?.trim() || '';
      
      // Remove markdown code blocks if present
      let cleanedResponse = responseText;
      if (responseText.startsWith('```json')) {
        cleanedResponse = responseText.replace(/```json\n?/g, '').replace(/```\n?$/g, '');
      } else if (responseText.startsWith('```')) {
        cleanedResponse = responseText.replace(/```\n?/g, '');
      }

      const result: TranslationCheckResult = JSON.parse(cleanedResponse);

      // Validate result
      if (typeof result.isCorrect !== 'boolean' || typeof result.score !== 'number') {
        throw new Error('Invalid response format from AI');
      }

      return result;
    } catch (error: any) {
      console.error('AI Translation Check Error:', error);
      
      // Fallback to exact match if AI fails
      const isExactMatch = request.userAnswer.trim().toLowerCase() === 
                          request.correctAnswer.trim().toLowerCase();
      
      return {
        isCorrect: isExactMatch,
        score: isExactMatch ? 100 : 0,
        feedback: isExactMatch 
          ? 'Correct!' 
          : 'AI check failed, using exact match. Your answer does not match.',
        suggestions: isExactMatch ? undefined : [request.correctAnswer]
      };
    }
  }

  async checkMultipleAnswers(
    userAnswer: string,
    correctAnswers: string[],
    language: string
  ): Promise<TranslationCheckResult> {
    // Check against each correct answer and return the best match
    const checks = await Promise.all(
      correctAnswers.map(correctAnswer =>
        this.checkTranslation({
          userAnswer,
          correctAnswer,
          sourceLanguage: language,
          targetLanguage: language,
        })
      )
    );

    // Return the best scoring result
    return checks.reduce((best, current) => 
      current.score > best.score ? current : best
    );
  }
}

export const aiTranslationChecker = new AITranslationCheckerService();
