import { GoogleGenAI, Type } from "@google/genai";
import { Source } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function askDocumentQuestion(
  question: string,
  context: string,
  documentNames: string[]
): Promise<{ answer: string; sources: Source[]; answerFromDocuments: boolean }> {
  const prompt = `
    You are an intelligent Q&A assistant. Your task is to answer the user's question.
    
    1.  **First, prioritize answering based *only* on the provided context from the documents.** The context for each document is enclosed by '--- Document: [FILENAME] ---' and '--- End of Document: [FILENAME] ---'.
    2.  If you find the answer in the context, provide it and identify the specific text snippets from the documents that support your answer.
    3.  **If, and only if, the answer is not found in the context, you may use your general knowledge to answer the question.**
    4.  Your response must indicate whether the answer was found in the documents by setting the 'answerFromDocuments' flag. If using general knowledge, the 'sources' array must be empty.

    CONTEXT:
    ---
    ${context}
    ---

    QUESTION: ${question}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: "A concise answer to the user's question. If the answer isn't in the context, state that you cannot answer based on the documents or answer from general knowledge if appropriate."
            },
            sources: {
              type: Type.ARRAY,
              description: "An array of source snippets from the context that justify the answer. This should be an empty array if the answer comes from general knowledge.",
              items: {
                type: Type.OBJECT,
                properties: {
                  documentName: {
                    type: Type.STRING,
                    description: "The name of the document from which the snippet is extracted. Must match one of the document names provided in the context markers (e.g., '--- Document: [FILENAME] ---')."
                  },
                  snippet: {
                    type: Type.STRING,
                    description: "The exact, verbatim text snippet from the document that supports the answer."
                  }
                },
                required: ["documentName", "snippet"]
              }
            },
            answerFromDocuments: {
              type: Type.BOOLEAN,
              description: "Set to true if the answer was derived from the provided document context. Set to false if the answer was generated from general knowledge."
            }
          },
          required: ["answer", "sources", "answerFromDocuments"]
        }
      }
    });

    const resultText = response.text.trim();
    // It's possible for the model to return markdown `json ... ` even in JSON mode
    const jsonStr = resultText.startsWith('```json') ? resultText.slice(7, -3).trim() : resultText;
    const result = JSON.parse(jsonStr);
    
    return {
      answer: result.answer || "No answer was generated.",
      sources: result.sources || [],
      answerFromDocuments: result.answerFromDocuments ?? false
    };
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    // Fallback to non-JSON generation if JSON fails
    try {
        const fallbackPrompt = `First try to answer the question "${question}" based on the following context: ${context}. If you cannot, use your general knowledge but mention that the answer is not from the provided context.`;
        const fallbackResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: fallbackPrompt,
        });
        return {
            answer: fallbackResponse.text.trim(),
            sources: [], // No sources on fallback
            answerFromDocuments: false
        };
    } catch (fallbackError) {
        console.error("Fallback Gemini API call failed:", fallbackError);
        return {
            answer: "Sorry, I encountered an error while processing your question. Please try again.",
            sources: [],
            answerFromDocuments: false
        };
    }
  }
}