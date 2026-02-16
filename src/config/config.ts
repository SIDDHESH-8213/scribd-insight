import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables from .env file
dotenv.config();

/**
 * Zod Schema for Environment Variables
 * This ensures that the application fails fast if critical configuration is missing.
 */
const envSchema = z.object({
  PORT: z.string().default('3000').transform((val) => parseInt(val, 10)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // LLM Keys
  GOOGLE_API_KEY: z.string().min(1, "Google API Key is required"),
  
  // Vector DB Keys
  PINECONE_API_KEY: z.string().min(1, "Pinecone API Key is required"),
  PINECONE_INDEX: z.string().min(1, "Pinecone Index Name is required"),
  
  // Redis Configuration (with defaults for local development)
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().default('6379').transform((val) => parseInt(val, 10)),
  REDIS_PASSWORD: z.string().optional(),
});

// Parse and validate the environment variables
const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Invalid environment variables:', parsedEnv.error.format());
  process.exit(1); // Hard crash if config is bad
}

export const config = parsedEnv.data;