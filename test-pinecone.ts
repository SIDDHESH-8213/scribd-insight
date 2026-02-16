import { pineconeIndex } from "./src/services/pinecone";
import { v4 as uuidv4 } from "uuid";

async function testPinecone() {
  console.log("🌲 Testing Pinecone Connection & Upsert...");

  try {
    // 1. Create a Fake Vector (All zeros)
    // We use 3072 because that is your index dimension
    const fakeVector = new Array(3072).fill(0.12345);

    const record = {
      id: "test-id-" + uuidv4(),
      values: fakeVector,
      metadata: {
        text: "This is a test record",
        source: "test-script",
        chunkIndex: 0
      }
    };

    console.log("📦 payload created. Attempting upsert...");

    // 2. Try Standard Upsert (Array)
    await pineconeIndex.upsert([record]);
    
    console.log("✅ Success! Record saved.");

  } catch (error) {
    console.error("❌ Test Failed!");
    console.error(error);
  }
}

testPinecone();