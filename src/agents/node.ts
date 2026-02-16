import { AgentState } from "./state";
import { pineconeIndex } from "../services/pinecone";
import { embeddings, llmFlash, llmPro } from "../services/llm";
import { Document } from "@langchain/core/documents";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { z } from "zod";

/**
 * 1. RETRIEVER NODE
 * Fetches relevant documents from Pinecone based on the user's question.
 */
export async function retrieve(state: AgentState): Promise<Partial<AgentState>> {
  console.log("🔍 Node: Retrieving...");
  const { question } = state;

  // Embed the query
  const queryEmbedding = await embeddings.embedQuery(question);

  // Search Pinecone
  const results = await pineconeIndex.query({
    vector: queryEmbedding,
    topK: 8,
    includeMetadata: true,
  });

  // Convert Pinecone results back to LangChain Documents
  const documents = results.matches.map((match) => 
    new Document({
      pageContent: match.metadata?.text as string || "",
      metadata: match.metadata,
    })
  );

  return { documents };
}

/**
 * 2. GRADER NODE
 * Uses the fast Gemini Flash model to score relevance.
 * If documents are irrelevant, we will trigger a rewrite.
 */

const gradeSchema = z.object({
  score: z.enum(["yes", "no"]).describe("Is the document relevant to the question?"),
});

export async function gradeDocuments(state: AgentState): Promise<Partial<AgentState>> {
  console.log("📝 Node: Grading...");
  const { question, documents } = state;
  
  // We check the first document (the top match)
  const docToGrade = documents?.[0]?.pageContent || "";

  const grader = llmFlash.withStructuredOutput(gradeSchema);
  
  const prompt = `You are an expert grader assessing the relevance of a retrieved document to a user's question.
  
  STRICT RULES:
  1. If the document contains information that could HELP answer the question, even partially, grade it as 'yes'.
  2. If the document is semantically related (e.g., the question asks for "authors" and the document lists "names of students"), grade it as 'yes'.
  3. Only grade as 'no' if the document is completely irrelevant to the topic.
  
  User Question: ${question}
  
  Retrieved Document Snippet: 
  "${docToGrade.substring(0, 1000)}"
  
  Binary Score ('yes' or 'no'):`;

  const result = await grader.invoke(prompt);
  const grade = result.score;

  console.log(`✅ Grader Result: ${grade}`);
  return { grade };
}

/**
 * 3. GENERATOR NODE
 * Uses the smart Gemini Pro model to synthesize the answer.
 */
export async function generate(state: AgentState): Promise<Partial<AgentState>> {
  console.log("💡 Node: Generating...");
  const { question, documents } = state;

  // Combine all docs into context
  const context = documents.map((d) => d.pageContent).join("\n\n");

  const prompt = `You are an assistant for question-answering tasks. 
  Use the following pieces of retrieved context to answer the question. 
  If you don't know the answer, just say that you don't know. 
  Keep the answer concise.

  Question: ${question} 
  Context: ${context} 
  Answer:`;

  const response = await llmPro.invoke([new HumanMessage(prompt)]);
  
  return { 
  generation: response.content as string,
  grade: "yes",
  steps: ["Search Pinecone", "Verify Relevance", "Synthesize Answer"] // Hardcode these for now
};
}

/**
 * 4. REWRITE NODE
 * If grading fails, we rewrite the query to be better.
 */
export async function rewriteQuery(state: AgentState): Promise<Partial<AgentState>> {
  console.log("🔄 Node: Rewriting Query...");
  const { question } = state;

  const prompt = `Look at the input and try to reason about the underlying semantic intent / meaning. 
  Rewrite the initial question to be more specific and likely to retrieve relevant documents.
  
  Initial Question: ${question}
  Improved Question:`;

  const response = await llmPro.invoke([new HumanMessage(prompt)]);
  
  return { 
    question: response.content as string,
    grade: null // Reset grade to trigger retrieval again
  };
}