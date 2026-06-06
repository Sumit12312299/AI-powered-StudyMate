const { GoogleGenerativeAI } = require('@google/generative-ai');

// Helper to initialize Gemini
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.warn('WARNING: Gemini API Key is not set or is using the default placeholder. Using mock generation mode.');
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
};

/**
 * Generates both concise and detailed summaries, plus key terms from the note text.
 */
const generateSummaryFromText = async (text) => {
  const genAI = getGeminiClient();
  const truncatedText = text.substring(0, 80000); // Guard limit

  if (!genAI) {
    // Return high-quality mock data for testing
    return {
      conciseSummary: "This is a mock concise summary. To get real AI summaries, please set your Gemini API key in backend/.env. This document covers key concepts and provides a comprehensive overview of the uploaded text materials.",
      detailedSummary: "### Major Takeaways\n- **Point 1**: This is a mock detailed point describing the core components of the note material.\n- **Point 2**: Important parameters are structured logically.\n\n### Critical Review\nThe text details standard processes and highlights optimization techniques. You can configure the Gemini API Key to enable complete document parsing.",
      keywords: ["StudyMate", "Mock Data", "AI Summary", "Education"],
    };
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: 'application/json' },
    });

    const prompt = `
      You are an expert tutor. Summarize the following educational text.
      Return the output as a valid JSON object matching this schema:
      {
        "conciseSummary": "A brief, 2-3 sentence overview of the text.",
        "detailedSummary": "A thorough summary formatted in Markdown. Use headings, bullet points, and bold text for readability.",
        "keywords": ["array", "of", "4-6", "key", "topics", "or", "terms"]
      }

      Text to summarize:
      ${truncatedText}
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return JSON.parse(responseText);
  } catch (error) {
    console.error('Gemini Summary generation error:', error);
    throw new Error(`AI generation failed: ${error.message}`);
  }
};

/**
 * Generates an array of quiz questions based on the text.
 */
const generateQuizFromText = async (text, numQuestions = 5) => {
  const genAI = getGeminiClient();
  const truncatedText = text.substring(0, 80000);

  if (!genAI) {
    // Return high-quality mock quiz
    return [
      {
        questionText: "What is the primary tech stack used to build the StudyMate application?",
        questionType: "mcq",
        options: ["LAMP Stack", "MERN Stack", "Django + Postgres", "Ruby on Rails"],
        correctAnswer: "MERN Stack",
        explanation: "StudyMate is built using MongoDB, Express, React, and Node.js (MERN stack).",
      },
      {
        questionText: "The Gemini API key must be defined in the frontend folder environment variables.",
        questionType: "true_false",
        options: ["True", "False"],
        correctAnswer: "False",
        explanation: "The Gemini API key is defined in the backend .env file for security, protecting it from being exposed to the client side.",
      },
      {
        questionText: "What is the main role of pdf-parse in this application?",
        questionType: "short_answer",
        options: [],
        correctAnswer: "To extract text from uploaded PDF notes so the AI can summarize it and generate quizzes.",
        explanation: "pdf-parse extracts raw text from PDF files, which is then processed by the backend and sent to Gemini.",
      },
    ];
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: 'application/json' },
    });

    const prompt = `
      You are an expert tutor. Generate exactly ${numQuestions} educational questions based on the text below.
      Mix the questions between MCQs, True/False, and Short Answer types.
      Return the output as a valid JSON array of question objects matching this schema:
      [
        {
          "questionText": "The question question statement?",
          "questionType": "mcq" | "true_false" | "short_answer",
          "options": ["Option A", "Option B", "Option C", "Option D"], // Provide only for 'mcq'. Empty array for other types.
          "correctAnswer": "The correct option or 'True'/'False' or a sample short answer.",
          "explanation": "Brief explanation why this is the correct answer."
        }
      ]

      Text to parse:
      ${truncatedText}
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return JSON.parse(responseText);
  } catch (error) {
    console.error('Gemini Quiz generation error:', error);
    throw new Error(`AI generation failed: ${error.message}`);
  }
};

/**
 * Responds to a user question using the PDF text context and chat history.
 */
const getPDFChatResponse = async (noteText, chatHistory, userQuestion) => {
  const genAI = getGeminiClient();
  const truncatedText = noteText.substring(0, 40000); // Keep chunk manageable

  if (!genAI) {
    return "This is a mock assistant reply. Please configure your GEMINI_API_KEY in the backend `.env` file to chat with your document using Gemini 1.5 Flash. I am ready to answer any questions about your PDF contents!";
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    // Format chat history for prompt
    const formattedHistory = chatHistory
      .slice(-10) // last 10 messages for context
      .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n');

    const prompt = `
      You are StudyMate AI, a helpful study assistant. Your goal is to answer the user's question using the provided document context.
      If the answer cannot be found in the document, use your general knowledge to help, but mention that it's outside the document content.

      --- DOCUMENT CONTEXT ---
      ${truncatedText}
      ------------------------

      --- CONVERSATION HISTORY ---
      ${formattedHistory}
      ----------------------------

      User Question: ${userQuestion}

      Response (Be concise, clear, and direct):
    `;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Gemini Chat error:', error);
    throw new Error(`AI chat failed: ${error.message}`);
  }
};

module.exports = {
  generateSummaryFromText,
  generateQuizFromText,
  getPDFChatResponse,
};
