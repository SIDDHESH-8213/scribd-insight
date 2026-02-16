import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { config } from "../config/config";

const safetySettings = [
  {
    category: "HARM_CATEGORY_HARASSMENT",
    threshold: "BLOCK_ONLY_HIGH",
  },
  {
    category: "HARM_CATEGORY_HATE_SPEECH",
    threshold: "BLOCK_ONLY_HIGH",
  },
  {
    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
    threshold: "BLOCK_ONLY_HIGH",
  },
  {
    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
    threshold: "BLOCK_ONLY_HIGH",
  },
];

// ... existing imports ...

export const llmPro = new ChatGoogleGenerativeAI({
  model: "gemini-2.0-flash", // Much higher RPM/TPM on free tier
  apiKey: config.GOOGLE_API_KEY,
  temperature: 0.7,
  maxRetries: 0,
});

export const llmFlash = new ChatGoogleGenerativeAI({
  model: "gemini-2.0-flash", 
  apiKey: config.GOOGLE_API_KEY,
  temperature: 0, 
  maxRetries: 0,
});

/**
 * 3. The Embeddings Model
 * Note: Embeddings still use 'model' or 'modelName' depending on the class, 
 * but usually 'model' is safer now.
 */
export const embeddings = new GoogleGenerativeAIEmbeddings({
  model: "gemini-embedding-001", // This matches your API list
  apiKey: config.GOOGLE_API_KEY,
});