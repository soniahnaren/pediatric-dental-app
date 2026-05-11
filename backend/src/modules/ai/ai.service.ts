import { getOpenAI } from '../../config/openai';
import { env } from '../../config/env';
import { logger } from '../../config/logger';
import { AppError } from '../../utils/errors';
import {
  TRIAGE_SYSTEM_PROMPT,
  CHATBOT_SYSTEM_PROMPT,
  buildTriageUserPrompt,
  buildDentistProfileForEmbedding,
} from './prompts';

export interface TriageInput {
  childAge: number;
  symptoms: string[];
  description: string;
  duration?: string;
  hasFever?: boolean;
  hasBleeding?: boolean;
  hasSwelling?: boolean;
}

export interface TriageResult {
  triageLevel: 'EMERGENCY' | 'URGENT' | 'ROUTINE' | 'SELF_CARE';
  confidence: number;
  summary: string;
  firstAid: string[];
  redFlags: string[];
  recommendation: string;
  shouldEscalate: boolean;
}

const HARDCODED_EMERGENCY_KEYWORDS = [
  'unconscious',
  'cannot breathe',
  "can't breathe",
  'difficulty breathing',
  'severe bleeding',
  'heavy bleeding',
  'knocked out permanent tooth',
  'face swelling spreading',
];

export async function triageEmergency(input: TriageInput): Promise<TriageResult> {
  const lower = input.description.toLowerCase();
  const matchedKeyword = HARDCODED_EMERGENCY_KEYWORDS.find((k) => lower.includes(k));
  if (matchedKeyword) {
    logger.warn({ keyword: matchedKeyword }, 'Hard-coded emergency keyword matched, bypassing AI');
    return {
      triageLevel: 'EMERGENCY',
      confidence: 1.0,
      summary: 'Possible emergency detected — seek immediate care.',
      firstAid: [
        'Stay calm and keep your child still',
        'If breathing is affected, call emergency services immediately (108 in India / 911 in US)',
        'For severe bleeding, apply gentle pressure with clean gauze',
        'For a knocked-out permanent tooth, place it in milk and seek care within 30 minutes',
      ],
      redFlags: [`Detected: ${matchedKeyword}`],
      recommendation: 'Call emergency services or go to the nearest emergency room NOW.',
      shouldEscalate: true,
    };
  }

  const openai = getOpenAI();

  try {
    const completion = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: TRIAGE_SYSTEM_PROMPT },
        { role: 'user', content: buildTriageUserPrompt(input) },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new AppError('Empty AI response', 502, 'AI_EMPTY_RESPONSE');

    const parsed = JSON.parse(content) as TriageResult;

    if (!['EMERGENCY', 'URGENT', 'ROUTINE', 'SELF_CARE'].includes(parsed.triageLevel)) {
      throw new AppError('Invalid triage level from AI', 502, 'AI_INVALID_RESPONSE');
    }

    logger.info(
      { triageLevel: parsed.triageLevel, confidence: parsed.confidence, age: input.childAge },
      'Triage completed'
    );

    return parsed;
  } catch (err) {
    logger.error({ err }, 'Triage AI call failed');
    return {
      triageLevel: 'URGENT',
      confidence: 0.5,
      summary: 'We could not process this automatically. Please contact a dentist soon.',
      firstAid: ['Keep your child comfortable', 'Apply a cold compress for swelling', 'Avoid hard or hot foods'],
      redFlags: [],
      recommendation: 'Please call a pediatric dentist or visit a clinic for assessment.',
      shouldEscalate: true,
    };
  }
}

export async function* chatbotStream(messages: Array<{ role: 'user' | 'assistant'; content: string }>): AsyncGenerator<string> {
  const openai = getOpenAI();

  const stream = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    temperature: 0.7,
    stream: true,
    messages: [{ role: 'system', content: CHATBOT_SYSTEM_PROMPT }, ...messages],
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}

export async function generateDentistEmbedding(profile: {
  specialties: string[];
  yearsOfExperience: number;
  bio: string;
  languages: string[];
  emergencyAvailable: boolean;
  acceptedInsurances: string[];
}): Promise<number[]> {
  const openai = getOpenAI();
  const text = buildDentistProfileForEmbedding(profile);

  const response = await openai.embeddings.create({
    model: env.OPENAI_EMBEDDING_MODEL,
    input: text,
  });

  return response.data[0].embedding;
}

export async function generateQueryEmbedding(query: string): Promise<number[]> {
  const openai = getOpenAI();
  const response = await openai.embeddings.create({
    model: env.OPENAI_EMBEDDING_MODEL,
    input: query,
  });
  return response.data[0].embedding;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}
