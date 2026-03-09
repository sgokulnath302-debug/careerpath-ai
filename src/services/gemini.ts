import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export const analyzeStudentProfile = async (marks: Record<string, number>) => {
  const prompt = `Analyze the following academic marks and provide a strategic career profile.
  Marks: ${JSON.stringify(marks)}
  
  Provide the response in JSON format with the following structure:
  {
    "analysis": "A detailed summary of the student's profile",
    "suggestions": ["Career 1", "Career 2", "Career 3"],
    "institutions": ["Institution 1", "Institution 2"],
    "metrics": {
      "stability": number (0-100),
      "growth": number (0-100),
      "innovation": number (0-100)
    }
  }`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeExpertProfile = async (data: {
  currentRole: string;
  experience: string;
  targetRole: string;
  skills: string;
}) => {
  const prompt = `Perform a Career Gap Analysis for the following professional profile:
  Current Role: ${data.currentRole}
  Experience: ${data.experience} years
  Target Role: ${data.targetRole}
  Skills: ${data.skills}
  
  Provide the response in JSON format with the following structure:
  {
    "analysis": "A detailed gap analysis and leadership readiness assessment",
    "trajectories": [
      { "title": "Direct Path", "description": "..." },
      { "title": "Strategic Shift", "description": "..." },
      { "title": "Long-term Goal", "description": "..." }
    ],
    "metrics": {
      "stability": number (0-100),
      "growth": number (0-100),
      "innovation": number (0-100)
    }
  }`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeResume = async (base64Data: string, mimeType: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: [
      {
        parts: [
          { inlineData: { data: base64Data.split(",")[1], mimeType } },
          { text: "Extract professional details from this resume. Return as JSON: { 'currentRole': '...', 'experience': '...', 'skills': '...' }. Experience should be a number representing years." }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
};

export const getChatResponse = async (message: string, context: any) => {
  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: `You are AI Prometheus, the intelligent conversational counselor for CareerPath AI. 
      You have access to the user's current profile context: ${JSON.stringify(context)}.
      Provide professional, encouraging, and data-driven advice. 
      Suggest specific institutions (e.g., IIT Madras, Anna University) and market trends.
      If asked for a roadmap, provide a structured multi-step action plan.`,
    },
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};

export const performOCR = async (base64Image: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: [
      {
        parts: [
          { inlineData: { data: base64Image.split(",")[1], mimeType: "image/png" } },
          { text: "Extract the subject names and marks from this marksheet. Return as JSON: { 'Math': 90, 'Physics': 85, ... }" }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
};
