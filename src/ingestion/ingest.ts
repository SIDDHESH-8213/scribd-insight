import { LlamaParseReader } from "llama-cloud-services"; 
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Pinecone } from '@pinecone-database/pinecone';
import { config } from "../config/config"; // Import config directly
import { embeddings } from "../services/llm";
import { v4 as uuidv4 } from "uuid";

const pc = new Pinecone({ apiKey: config.PINECONE_API_KEY });
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const SPLITTER_CONFIG = {
  chunkSize: 1000,
  chunkOverlap: 200,
};

export const ingestDocument = async (filePath: string) => {
  console.log(`🚀 Starting ingestion for: ${filePath}`);

  try {
    // 0. Get Index Host (One time setup)
    console.log("🔍 Resolving Pinecone Host...");
    const indexDesc = await pc.describeIndex("scribd-insight");
    const host = indexDesc.host;
    if (!host) throw new Error("Could not resolve Pinecone Host URL");
    const upsertUrl = `https://${host}/vectors/upsert`;
    console.log(`✅ Target: ${host}`);

    // 1. Parse PDF
    console.log("📄 Uploading and parsing file...");
    const reader = new LlamaParseReader({ resultType: "markdown" });
    const documents = await reader.loadData(filePath);
    const rawText = documents.map((doc) => doc.text).join("\n\n");
    if (!rawText) throw new Error("❌ LlamaParse failed to extract text.");
    console.log(`✅ Extracted ${rawText.length} characters.`);

    // 2. Split Text
    const splitter = new RecursiveCharacterTextSplitter(SPLITTER_CONFIG);
    const splitDocs = await splitter.createDocuments([rawText]);
    console.log(`🧩 Split into ${splitDocs.length} chunks. Starting Serial Processing...`);

    // 3. Process & Upsert Loop
    const BATCH_SIZE = 50;
    let vectorBuffer: any[] = [];

    for (let i = 0; i < splitDocs.length; i++) {
      const doc = splitDocs[i];
      process.stdout.write(`⚡ Chunk ${i + 1}/${splitDocs.length}... `);

      try {
        const vector = await embeddings.embedQuery(doc.pageContent);
        
        if (vector && vector.length > 0) {
          vectorBuffer.push({
            id: uuidv4(),
            values: vector,
            metadata: {
              text: doc.pageContent,
              source: filePath,
              chunkIndex: i,
            }
          });
          console.log("✅ OK");
        } else {
          console.log("⚠️ Empty");
        }

        // 4. Batch Upsert when buffer is full
        if (vectorBuffer.length >= BATCH_SIZE || i === splitDocs.length - 1) {
          if (vectorBuffer.length > 0) {
            console.log(`\n💾 Upserting batch of ${vectorBuffer.length}...`);
            
            // RAW FETCH upsert (Bypasses SDK Validation Bug)
            const response = await fetch(upsertUrl, {
              method: "POST",
              headers: {
                "Api-Key": config.PINECONE_API_KEY,
                "Content-Type": "application/json"
              },
              body: JSON.stringify({ vectors: vectorBuffer })
            });

            if (!response.ok) {
              const errText = await response.text();
              throw new Error(`Pinecone API Error: ${errText}`);
            }
            console.log("   ✅ Saved!");
            vectorBuffer = []; // Clear buffer
          }
        }

        await sleep(1000); // Rate limit safety

      } catch (e: any) {
        console.log("❌ Failed");
        console.error(e.message);
      }
    }

    console.log("🎉 Ingestion Complete!");

  } catch (error) {
    console.error("❌ Ingestion Failed:", error);
    process.exit(1);
  }
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2];
  if (!file) { console.error("Please provide a file path"); process.exit(1); }
  ingestDocument(file);
}