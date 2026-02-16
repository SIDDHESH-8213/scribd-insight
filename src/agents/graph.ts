import { StateGraph, END } from "@langchain/langgraph";
import { AgentState } from "./state";
import { retrieve, gradeDocuments, generate, rewriteQuery } from "./node";

/**
 * 1. Define State Channels
 * In LangGraph JS, we must define how each state field behaves.
 * - `value: null` means "overwrite with new value".
 * - If we wanted to append to a list (like chat history), we would use a reducer.
 */
const agentStateChannels = {
  question: {
    value: (x: string, y: string) => y ? y : x, // Overwrite
    default: () => ""
  },
  messages: {
    value: (x: any[], y: any[]) => x.concat(y), // Append logic for chat history
    default: () => []
  },
  documents: {
    value: (x: any[], y: any[]) => y, // Overwrite
    default: () => []
  },
  generation: {
    value: (x: string, y: string) => y, // Overwrite
    default: () => ""
  },
  grade: {
    value: (x: string, y: string) => y, // Overwrite
    default: () => null
  }
};

/**
 * 2. Initialize Graph
 */
const workflow = new StateGraph({
  channels: agentStateChannels
});

/**
 * 3. Add Nodes
 */
workflow.addNode("retrieve", retrieve);
workflow.addNode("gradeDocuments", gradeDocuments);
workflow.addNode("generate", generate);
workflow.addNode("rewriteQuery", rewriteQuery);

/**
 * 4. Add Edges (Linear Flow)
 */
// Start -> Retrieve
workflow.setEntryPoint("retrieve");

// Retrieve -> Grade
workflow.addEdge("retrieve", "gradeDocuments");

/**
 * 5. Conditional Logic
 * This function checks the state and returns the name of the next node.
 */
const checkRelevance = (state: AgentState) => {
  console.log("🚦 Deciding next step based on grade:", state.grade);

  if (state.grade === "yes") {
    return "generate"; // Documents are relevant, go to generation
  }
  
  return "rewriteQuery"; // Documents are irrelevant, rewrite and try again
};

// Add the Conditional Edge
// "gradeDocuments" is the source node.
// checkRelevance is the function that decides.
// The object maps the function's return strings to actual node names.
workflow.addConditionalEdges(
  "gradeDocuments",
  checkRelevance,
  {
    generate: "generate",
    rewriteQuery: "rewriteQuery",
  }
);

// Rewrite -> Retrieve (Loop back)
workflow.addEdge("rewriteQuery", "retrieve");

// Generate -> End
workflow.addEdge("generate", END);

/**
 * 6. Compile & Export
 * The compiled graph is what we actually run.
 */
export const app = workflow.compile();