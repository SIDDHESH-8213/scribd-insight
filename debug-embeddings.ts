import { embeddings } from "./src/services/llm";

async function test() {
  console.log("🔍 Testing Gemini Embeddings Connection...");
  try {
    // Try to embed a simple string
    const res = await embeddings.embedQuery("Hello world");
    
    console.log("✅ Success!");
    console.log("📊 Vector Length:", res.length);
    console.log("Sample values:", res.slice(0, 5));
    
    if (res.length === 768) {
        console.log("🎉 Dimensions are correct (768).");
    } else {
        console.error(`❌ Dimension Mismatch! Expected 768, got ${res.length}. Update Pinecone index.`);
    }

  } catch (e: any) {
    console.error("❌ Embedding Failed!");
    // Print the FULL error object to see the Google API message
    console.error(JSON.stringify(e, null, 2));
    console.error(e.message);
  }
}

test();