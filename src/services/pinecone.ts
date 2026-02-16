import { Pinecone } from '@pinecone-database/pinecone';
import { config } from '../config/config';

/**
 * Initialize Pinecone Client
 * The SDK automatically handles connection pooling and retries.
 */
const pc = new Pinecone({
  apiKey: config.PINECONE_API_KEY,
});

/**
 * Get Index Reference
 * We target the specific index defined in our environment variables.
 * * Note: This does not make a network call immediately. It just creates
 * a reference object that we can use for queries and upserts later.
 */
export const pineconeIndex = pc.index(config.PINECONE_INDEX);

/**
 * Helper: Check connection
 * Optional utility to verify we can talk to Pinecone on startup.
 */
export const checkPineconeConnection = async () => {
  try {
    const description = await pc.describeIndex(config.PINECONE_INDEX);
    console.log(`✅ Pinecone Connected: ${description.name} (Status: ${description.status.state})`);
  } catch (error) {
    console.error('❌ Pinecone Connection Error:', error);
    process.exit(1); // Fail fast if vector DB is unreachable
  }
};