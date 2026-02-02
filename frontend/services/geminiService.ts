
import { GoogleGenAI, Type } from "@google/genai";
import { Student } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const filterStudentsWithAI = async (students: Student[], query: string): Promise<string[]> => {
  if (!query || query.trim() === '') return students.map(s => s.id);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        Analyze the following list of students and the natural language search query.
        Return ONLY a JSON array of student IDs that match the criteria.
        
        Query: "${query}"
        
        Students Data:
        ${JSON.stringify(students.map(s => ({
          id: s.id,
          name: `${s.firstName} ${s.lastName}`,
          major: s.major,
          year: s.year,
          status: s.status,
          gpa: s.gpa
        })))}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "ID of the matching student"
          }
        }
      }
    });

    const result = JSON.parse(response.text.trim());
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error("AI Search Error:", error);
    // Fallback to basic local filtering if AI fails
    return students
      .filter(s => 
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(query.toLowerCase()) ||
        s.major.toLowerCase().includes(query.toLowerCase())
      )
      .map(s => s.id);
  }
};
