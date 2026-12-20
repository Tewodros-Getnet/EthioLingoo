import { TextToSpeechClient } from '@google-cloud/text-to-speech';
import * as admin from 'firebase-admin';
import { v4 as uuidv4 } from 'uuid';

interface TTSRequest {
  text: string;
  languageCode: string; // 'am-ET' for Amharic, 'en-US' for English
  voiceGender?: 'MALE' | 'FEMALE' | 'NEUTRAL';
  speakingRate?: number; // 0.5 to 2.0, default 1.0
}

interface TTSResult {
  audioUrl: string;
  duration?: number;
  format: string;
}

export class AITextToSpeechService {
  private ttsClient: TextToSpeechClient;
  private bucket: ReturnType<typeof admin.storage>;

  constructor() {
    // Initialize Google Cloud TTS client
    // Will use GOOGLE_APPLICATION_CREDENTIALS env var for auth
    this.ttsClient = new TextToSpeechClient();
    this.bucket = admin.storage();
  }

  async generateSpeech(request: TTSRequest): Promise<TTSResult> {
    try {
      // Map language codes
      const voiceLanguageCode = this.mapLanguageCode(request.languageCode);
      
      // Prepare TTS request
      const ttsRequest = {
        input: { text: request.text },
        voice: {
          languageCode: voiceLanguageCode,
          ssmlGender: request.voiceGender || 'NEUTRAL',
        },
        audioConfig: {
          audioEncoding: 'MP3' as const,
          speakingRate: request.speakingRate || 1.0,
          pitch: 0.0,
          volumeGainDb: 0.0,
        },
      };

      // Generate speech
      const [response] = await this.ttsClient.synthesizeSpeech(ttsRequest);

      if (!response.audioContent) {
        throw new Error('No audio content generated');
      }

      // Generate unique filename
      const filename = `audio/${request.languageCode}/${uuidv4()}.mp3`;
      const file = this.bucket.bucket().file(filename);

      // Upload to Firebase Storage
      await file.save(response.audioContent as Buffer, {
        metadata: {
          contentType: 'audio/mpeg',
          metadata: {
            text: request.text,
            language: request.languageCode,
            generatedAt: new Date().toISOString(),
          },
        },
        public: true, // Make publicly accessible
      });

      // Get public URL
      const publicUrl = `https://storage.googleapis.com/${this.bucket.bucket().name}/${filename}`;

      return {
        audioUrl: publicUrl,
        format: 'mp3',
      };
    } catch (error: any) {
      console.error('Text-to-Speech Error:', error);
      throw new Error(`Failed to generate speech: ${error.message}`);
    }
  }

  async generateBatchSpeech(texts: Array<{ text: string; id: string; languageCode: string }>): Promise<Record<string, TTSResult>> {
    const results: Record<string, TTSResult> = {};

    // Process in parallel (but limit concurrency to avoid rate limits)
    const batchSize = 5;
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async ({ id, text, languageCode }) => {
          try {
            const result = await this.generateSpeech({ text, languageCode });
            return { id, result };
          } catch (error) {
            console.error(`Failed to generate speech for ${id}:`, error);
            return { id, result: null };
          }
        })
      );

      batchResults.forEach(({ id, result }) => {
        if (result) {
          results[id] = result;
        }
      });
    }

    return results;
  }

  private mapLanguageCode(code: string): string {
    // Map our internal codes to Google Cloud TTS language codes
    const mapping: Record<string, string> = {
      'am': 'am-ET', // Amharic (Ethiopia)
      'om': 'en-US', // Afaan Oromo - fallback to English (Google doesn't support Oromo)
      'en': 'en-US', // English
    };

    return mapping[code] || 'en-US';
  }

  async deleteAudio(audioUrl: string): Promise<void> {
    try {
      // Extract filename from URL
      const urlParts = audioUrl.split('/');
      const filename = urlParts.slice(-2).join('/'); // audio/{lang}/{uuid}.mp3

      await this.bucket.bucket().file(filename).delete();
    } catch (error: any) {
      console.error('Delete Audio Error:', error);
      // Don't throw - deletion is non-critical
    }
  }
}

export const aiTextToSpeech = new AITextToSpeechService();
