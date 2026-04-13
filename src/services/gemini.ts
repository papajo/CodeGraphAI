import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface Node {
  id: string;
  label: string;
  type: 'function' | 'class' | 'variable' | 'module' | 'interface';
  description?: string;
}

export interface Edge {
  source: string;
  target: string;
  type: 'calls' | 'uses' | 'inherits' | 'imports' | 'implements';
}

export interface GraphData {
  nodes: Node[];
  links: Edge[];
}

export async function analyzeCode(code: string): Promise<GraphData> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Analyze the following code and extract its structural components as a graph. 
    Identify functions, classes, interfaces, and significant variables as nodes.
    Identify relationships like calls, inheritance, usage, and imports as edges.
    
    Return the result in JSON format matching this structure:
    {
      "nodes": [
        { "id": "unique_id", "label": "display_name", "type": "function|class|variable|module|interface", "description": "brief purpose" }
      ],
      "links": [
        { "source": "node_id_1", "target": "node_id_2", "type": "calls|uses|inherits|imports|implements" }
      ]
    }

    Code to analyze:
    ${code}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          nodes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                label: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['function', 'class', 'variable', 'module', 'interface'] },
                description: { type: Type.STRING },
              },
              required: ['id', 'label', 'type'],
            },
          },
          links: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                source: { type: Type.STRING },
                target: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['calls', 'uses', 'inherits', 'imports', 'implements'] },
              },
              required: ['source', 'target', 'type'],
            },
          },
        },
        required: ['nodes', 'links'],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");
  
  try {
    return JSON.parse(text) as GraphData;
  } catch (e) {
    console.error("Failed to parse Gemini response:", text);
    throw new Error("Invalid graph data received from AI");
  }
}
