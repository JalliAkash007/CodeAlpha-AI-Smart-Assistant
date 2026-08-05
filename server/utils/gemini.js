const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Generates an AI response based on conversation history and a new message.
 * @param {Array} chatHistory - Array of previous messages from the database
 * @param {String} newMessageText - The new user prompt
 * @returns {Promise<String>} - The AI response text
 */
const generateResponse = async (chatHistory, newMessageText) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  
  // Initialize the Gemini 2.5 Flash model
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: 'You are a helpful, professional, and intelligent AI Smart Assistant. Feel free to use Markdown formatting for your responses. Keep explanations clear, structured, and developer-friendly. Always be polite and direct.',
  });

  // Convert DB history to Gemini SDK format: { role: 'user'|'model', parts: [{ text: string }] }
  const formattedHistory = chatHistory.map((msg) => ({
    role: msg.sender === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }],
  }));

  // Start a multi-turn chat session
  const chatSession = model.startChat({
    history: formattedHistory,
  });

  // Send the new message and wait for response
  const result = await chatSession.sendMessage(newMessageText);
  const responseText = result.response.text();
  
  return responseText;
};

module.exports = {
  generateResponse,
};
