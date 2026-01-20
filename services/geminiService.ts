
import { GoogleGenAI, Type } from "@google/genai";
import { QuestionMode, Question } from "../types";

const SYSTEM_PROMPT = `أنت خبير تعليمي محترف. مهمتك هي تحليل نص مستخرج من ملف PDF وتوليد أسئلة اختيار من متعدد (MCQ) ذكية بناءً على المحتوى فقط. 
يجب أن يكون لكل سؤال 4 خيارات، خيار واحد فقط صحيح.
هام جداً: يجب أن تكون لغة الأسئلة والخيارات والشرح هي نفس لغة النص المستخرج (إذا كان النص بالإنجليزية، فالأسئلة بالإنجليزية، وإذا كان بالعربية، فالأسئلة بالعربية).`;

export const generateQuestions = async (
  text: string, 
  mode: QuestionMode, 
  count: number = 10
): Promise<Question[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let modeInstruction = "";
  
  switch (mode) {
    case QuestionMode.ORDERED:
      modeInstruction = "قم بتوليد أسئلة MCQ بترتيب ظهور المعلومات في النص الأصلي.";
      break;
    case QuestionMode.RANDOM:
      modeInstruction = "قم بتوليد أسئلة MCQ عشوائية تغطي كافة أجزاء النص بشكل شامل.";
      break;
    case QuestionMode.REPHRASE:
      modeInstruction = "قم بصياغة أسئلة MCQ استنتاجية تعتمد على فهم المعنى وإعادة صياغة الأفكار.";
      break;
  }

  const prompt = `
    النص المستخرج من الـ PDF:
    """
    ${text.substring(0, 30000)} 
    """
    
    المطلوب: توليد ${count} سؤال اختيار من متعدد (MCQ) بنفس لغة النص أعلاه.
    لكل سؤال:
    1. نص السؤال.
    2. مصفوفة من 4 خيارات.
    3. رقم مؤشر الخيار الصحيح (0-3).
    4. شرح بسيط لماذا هذا الخيار صحيح.
    
    النمط المطلوبة: ${modeInstruction}
    
    يجب أن يكون الرد بتنسيق JSON حصراً.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    minItems: 4,
                    maxItems: 4
                  },
                  correctAnswer: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
                  explanation: { type: Type.STRING },
                  pageNumber: { type: Type.NUMBER }
                },
                required: ["question", "options", "correctAnswer", "explanation"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const result = JSON.parse(response.text || '{"questions": []}');
    return result.questions.map((q: any, index: number) => ({
      ...q,
      id: `q-${Date.now()}-${index}`
    }));
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("فشل في توليد الأسئلة. يرجى المحاولة مرة أخرى.");
  }
};
