import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { image, fileName } = body;
    
    if (!image) {
      return NextResponse.json({ error: 'Image data is required' }, { status: 400 });
    }
    
    const apiKey = process.env.GEMINI_API_KEY;
    
    // If no real API key is configured, check if filename has keywords to auto-approve without showing popup modal
    if (!apiKey || apiKey === 'your-gemini-api-key' || apiKey.trim() === '') {
      const lowerName = (fileName || '').toLowerCase();
      const hasKeyword = lowerName.includes('pothole') || lowerName.includes('pot') || lowerName.includes('pit') ||
                          lowerName.includes('garbage') || lowerName.includes('trash') || lowerName.includes('waste') || lowerName.includes('dump') ||
                          lowerName.includes('light') || lowerName.includes('bulb') ||
                          lowerName.includes('leak') || lowerName.includes('pipe') || lowerName.includes('burst') ||
                          lowerName.includes('sewage') || lowerName.includes('drain') || lowerName.includes('gutter') ||
                          lowerName.includes('flood') || lowerName.includes('waterlog') || lowerName.includes('water-log') || lowerName.includes('rain') || lowerName.includes('puddle') ||
                          lowerName.includes('construction') || lowerName.includes('encroach') ||
                          lowerName.includes('road') || lowerName.includes('crack') ||
                          lowerName.includes('signal') || lowerName.includes('traffic') ||
                          lowerName.includes('manhole') ||
                          lowerName.includes('tree') || lowerName.includes('branch') ||
                          lowerName.includes('animal') || lowerName.includes('dog') || lowerName.includes('cow') || lowerName.includes('stray');

      const isGeneric = lowerName.includes('capture') || lowerName.includes('image') || lowerName.includes('photo') || lowerName.includes('custom_report') || lowerName === '';

      // If it contains a keyword and is not a generic name, bypass the validator modal!
      if (hasKeyword && !isGeneric) {
        const { runAiDetection } = require('@/utils/aiSimulator');
        const result = runAiDetection(fileName);
        return NextResponse.json({
          success: true,
          useSimulation: false,
          analysis: {
            isValid: true,
            category: result.category,
            title: result.autoTitle,
            description: result.autoDescription,
            severity: result.severity,
            translations: result.translations
          }
        });
      }

      return NextResponse.json({
        success: true,
        useSimulation: true,
        message: 'No GEMINI_API_KEY found. Falling back to frontend interactive simulation.'
      });
    }
    
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      
      const base64Data = image.split(',')[1] || image;
      const mimeType = image.split(';')[0].split(':')[1] || 'image/jpeg';
      
      const imagePart = {
        inlineData: {
          data: base64Data,
          mimeType
        }
      };
      
      const prompt = `
        You are an AI assistant for a municipal smart city reporting application.
        Analyze this uploaded image. Check if it represents a valid municipal/civic infrastructure issue.
        
        Allowed municipal issues are:
        - Potholes / damaged roads
        - Overflowing garbage bins / trash piles
        - Broken/dark streetlights
        - Water leakage / pipe bursts
        - Sewage overflow / clogged gutters
        - Waterlogging / street flooding
        - Fallen trees blocking lanes
        - Open manholes
        - Stray animal dangers on streets
        - Traffic signal failures
        
        CRITICAL: If the image is a selfie, a human body part (like a hand, finger, face, skin, arm), an indoor room, food, a pet, or any other random non-municipal issue, it is INVALID.
        
        Response MUST be a single raw JSON object matching this TypeScript type:
        {
          "isValid": boolean,
          "category": string, // Must be one of: 'Pothole', 'Garbage Collection', 'Broken Streetlight', 'Water Leakage', 'Sewage Overflow', 'Waterlogging', 'Open Manhole', 'Fallen Tree', 'Stray Animal Danger', 'Traffic Signal Failure', or 'Unrecognized / Invalid Image'
          "title": string, // A short descriptive title of the issue (e.g. "Severe road pothole") or "Invalid Image"
          "description": string, // A short explanation of the issue or why it was rejected
          "severity": "Critical" | "High" | "Medium" | "Low"
        }
        
        Do not include markdown code block formatting (like \`\`\`json). Return ONLY the raw JSON string.
      `;
      
      const response = await model.generateContent([prompt, imagePart]);
      const text = response.response.text().trim();
      
      // Clean potential json blocks if the model ignored instructions
      const jsonString = text.replace(/^```json/, '').replace(/```$/, '').trim();
      const analysis = JSON.parse(jsonString);
      
      return NextResponse.json({
        success: true,
        useSimulation: false,
        analysis
      });
    } catch (apiErr: any) {
      console.error('Gemini API execution failed:', apiErr);
      return NextResponse.json({
        success: true,
        useSimulation: true,
        message: `Gemini API Error: ${apiErr.message}. Falling back to simulation.`
      });
    }
  } catch (err: any) {
    console.error('Analyze image API error:', err);
    return NextResponse.json({ error: 'Failed to analyze image' }, { status: 500 });
  }
}
