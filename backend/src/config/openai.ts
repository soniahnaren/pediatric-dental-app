import OpenAI from 'openai';
import { env } from './env';
import { logger } from './logger';

let client: OpenAI | null = null;

export function getOpenAI(): OpenAI {
  if (!client) {
    if (!env.OPENAI_API_KEY) {
      logger.warn('OPENAI_API_KEY not set — AI features disabled');
      throw new Error('OpenAI not configured');
    }
    client = new OpenAI({
      apiKey: env.OPENAI_API_KEY,
      timeout: 30_000,
      maxRetries: 2,
    });
  }
  return client;
}
