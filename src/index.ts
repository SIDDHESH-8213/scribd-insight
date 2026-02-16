import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { config } from "./config/config";
import { app as agent } from "./agents/graph"; // The compiled LangGraph
import { cacheService } from "./services/redis";
import { checkPineconeConnection } from "./services/pinecone";


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

/**
 * Middleware: Semantic Cache
 * Checks Redis for an existing answer to the user's question.
 * If found, returns immediately (Latency: <50ms).
 * If not, proceeds to the Agent (Latency: ~5-10s).
 */
const semanticCache = async (req: Request, res: Response, next: NextFunction) => {
  const { query } = req.body;

  if (!query) {
    return res.status(400).json({ error: "Query is required" });
  }

  try {
    // We use the query string as the cache key.
    // In production, you might hash this (e.g., SHA256) or use vector similarity.
    const cachedAnswer = await cacheService.get(`chat:${query.trim()}`);

    if (cachedAnswer) {
      console.log("⚡ Cache Hit! Returning stored answer.");
      return res.json({
        answer: cachedAnswer,
        source: "cache", // Helpful for debugging/frontend
      });
    }

    console.log("Empty Cache. Proceeding to Agent...");
    next();
  } catch (error) {
    console.error("Cache Error:", error);
    next(); // If Redis fails, fallback to the Agent (fail open)
  }
};

/**
 * POST /api/chat
 * The main entry point for the frontend.
 */
app.post("/api/chat", semanticCache, async (req: Request, res: Response) => {
  const { query, history } = req.body;

  try {
    console.log(`🤖 Agent received: "${query}"`);

    // Invoke the LangGraph Agent
    // We pass the initial state: the user's question and any chat history
    const result = await agent.invoke({
      question: query,
      messages: history || [],
    });

    // The result contains the final state of the graph
    const finalAnswer = result.generation;

    if (!finalAnswer) {
      throw new Error("Agent failed to generate an answer.");
    }

    // Save to Cache for future requests
    // We fire-and-forget this (don't await) to speed up the response
    cacheService.set(`chat:${query.trim()}`, finalAnswer);

    // Return the response
    res.json({
      answer: finalAnswer,
      source: "agent",
      steps: result.messages?.length || 0, // Optional: tell user how many steps it took
    });

  } catch (error) {
    console.error("❌ Agent Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Start Server
app.listen(config.PORT, async () => {
  console.log(`🚀 Server running on port ${config.PORT}`);
  
  // Verify connections on startup
  await checkPineconeConnection();
});