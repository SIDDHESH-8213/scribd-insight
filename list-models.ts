import { config } from "./src/config/config";

async function listModels() {
  console.log("🔍 Querying Google API for available models...");
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${config.GOOGLE_API_KEY}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      console.error("❌ API Error:", data.error.message);
      return;
    }

    // Filter for embedding models
    const embeddingModels = data.models
      .filter((m: any) => m.name.includes("gemini"))
      .map((m: any) => ({
        name: m.name,
        supportedMethods: m.supportedGenerationMethods
      }));

    console.log("✅ Available Embedding Models:");
    console.table(embeddingModels);

  } catch (error) {
    console.error("❌ Network Error:", error);
  }
}

listModels();