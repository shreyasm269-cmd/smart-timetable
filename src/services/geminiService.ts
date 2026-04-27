import { GoogleGenAI } from "@google/genai";
import { CalendarEvent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function processSchedulingQuery(query: string, currentContext: any) {
  const prompt = `
    You are a Smart Timetable Assistant AI named Chronos. Your job is to help a student manage their calendar, assignments, and study sessions.
    
    Current Date: ${new Date().toISOString()}
    Current Schedule: ${JSON.stringify(currentContext.events)}
    Current Tasks: ${JSON.stringify(currentContext.tasks)}
    
    User Query: "${query}"
    
    Instructions:
    1. Parse the user's intent (create event, find free time, reschedule, track assignment, etc.)
    2. If the user wants to add something, output a JSON response that includes a commands object.
    3. If there's a conflict, identify it.
    4. Provide a natural language response to the user.
    
    Respond in JSON format:
    {
      "intent": "create_event" | "query" | "create_task" | "none",
      "actionDetails": { ... }, 
      "response": "Natural language response here",
      "suggestedCommands": ["Suggest some follow up commands"]
    }
    
    Action Details Schemas:
    - create_event: { title, startTime, endTime, type, description, location }
    - create_task: { title, dueDate, priority }
    - query: { questionAboutSchedule }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    const text = response.text || "";
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      intent: "none",
      response: "I encountered an error processing your request. Please try again.",
      suggestedCommands: ["Try again"]
    };
  }
}

export async function suggestConflictResolution(conflictingEvents: CalendarEvent[], allEvents: CalendarEvent[]) {
  const prompt = `
    You are a Smart Timetable Assistant AI. Two or more events are overlapping in a student's schedule.
    
    Conflicting Events:
    ${JSON.stringify(conflictingEvents)}
    
    Overall Schedule Context (for finding free slots):
    ${JSON.stringify(allEvents.filter(e => !conflictingEvents.find(ce => ce.id === e.id)))}
    
    Instructions:
    1. Analyze the conflict.
    2. Suggest a specific resolution (e.g., move one event to a free slot, shorten one, etc.)
    3. Keep the response concise and helpful (max 3 sentences).
    
    Respond with just the plain text suggestion.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    
    return response.text || "I couldn't find an ideal solution right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error getting AI suggestion.";
  }
}
