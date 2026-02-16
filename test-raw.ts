import { Pinecone } from '@pinecone-database/pinecone';
import { config } from './src/config/config';

const pc = new Pinecone({ apiKey: config.PINECONE_API_KEY });

async function testRaw() {
  console.log("🔍 Resolving Index Host...");
  
  try {
    // 1. Get the Host URL dynamically
    const indexName = "scribd-insight";
    const description = await pc.describeIndex(indexName);
    const host = description.host;

    if (!host) {
      throw new Error(`Could not find host for index: ${indexName}`);
    }

    console.log(`✅ Host found: ${host}`);
    
    // 2. Prepare the Raw HTTP Request
    const url = `https://${host}/vectors/upsert`;
    const payload = {
      vectors: [
        {
          id: "raw-test-1",
          values: new Array(3072).fill(0.1), // Dummy data
          metadata: { source: "raw-http-test" }
        }
      ]
    };

    console.log("🚀 Sending Raw HTTP Request...");

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Api-Key": config.PINECONE_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log("✅ SUCCESS! Raw Request worked.");
      console.log("Response:", result);
    } else {
      console.error("❌ Raw Request Failed:", result);
    }

  } catch (error) {
    console.error("❌ Error:", error);
  }
}

testRaw();