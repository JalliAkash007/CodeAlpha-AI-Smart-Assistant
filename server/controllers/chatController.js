const Chat = require('../models/Chat');
const { generateResponse } = require('../utils/gemini');

/**
 * @desc    Send a message & converse with Gemini AI
 * @route   POST /api/chat
 * @access  Private
 */
const sendMessage = async (req, res) => {
  try {
    const { chatId, message } = req.body;
    const userId = req.user._id;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message content is required' });
    }

    let chat;
    let isNewChat = false;

    if (chatId) {
      // Continue an existing conversation
      chat = await Chat.findOne({ _id: chatId, userId });
      if (!chat) {
        return res.status(404).json({ success: false, message: 'Conversation not found' });
      }
    } else {
      // Start a brand new conversation
      isNewChat = true;
      const initialTitle = message.length > 30 ? `${message.substring(0, 30)}...` : message;
      chat = new Chat({
        userId,
        title: initialTitle,
        messages: [],
      });
    }

    // Capture the existing history *before* appending the new user message
    const history = chat.messages.map(msg => ({
      sender: msg.sender,
      text: msg.text,
    }));

    // Add user message to DB document
    chat.messages.push({
      sender: 'user',
      text: message,
    });

    // Generate response from Gemini API
    let aiResponseText;
    try {
      aiResponseText = await generateResponse(history, message);
    } catch (apiError) {
      console.error('Gemini API Error:', apiError);
      return res.status(502).json({
        success: false,
        message: 'AI Service is currently unavailable. Please verify API configuration.',
        error: apiError.message,
      });
    }

    // Add AI response to DB document
    chat.messages.push({
      sender: 'model',
      text: aiResponseText,
    });

    // Save chat
    await chat.save();

    res.status(200).json({
      success: true,
      chatId: chat._id,
      chatTitle: chat.title,
      userMessage: chat.messages[chat.messages.length - 2],
      modelMessage: chat.messages[chat.messages.length - 1],
      isNewChat,
    });
  } catch (error) {
    console.error('Send message general error:', error);
    res.status(500).json({ success: false, message: 'An internal server error occurred.' });
  }
};

/**
 * @desc    Get user's chat history (list of conversations)
 * @route   GET /api/chat/history
 * @access  Private
 */
const getChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    // Find all chats, sorted by last modified, projecting metadata but not full messages to save bandwidth
    const chats = await Chat.find({ userId })
      .select('title createdAt updatedAt')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      chats,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get a single chat conversation details (including messages)
 * @route   GET /api/chat/:id
 * @access  Private
 */
const getChatById = async (req, res) => {
  try {
    const chatId = req.params.id;
    const userId = req.user._id;

    const chat = await Chat.findOne({ _id: chatId, userId });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    res.status(200).json({
      success: true,
      chat,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Rename a chat conversation title
 * @route   PUT /api/chat/:id
 * @access  Private
 */
const renameChat = async (req, res) => {
  try {
    const chatId = req.params.id;
    const userId = req.user._id;
    const { title } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const chat = await Chat.findOneAndUpdate(
      { _id: chatId, userId },
      { title: title.trim() },
      { new: true }
    ).select('title createdAt updatedAt');

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    res.status(200).json({
      success: true,
      chat,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete a specific chat conversation
 * @route   DELETE /api/chat/:id
 * @access  Private
 */
const deleteChat = async (req, res) => {
  try {
    const chatId = req.params.id;
    const userId = req.user._id;

    const chat = await Chat.findOneAndDelete({ _id: chatId, userId });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Conversation deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Clear all chat history for the logged-in user
 * @route   DELETE /api/chat/history
 * @access  Private
 */
const clearAllHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    await Chat.deleteMany({ userId });

    res.status(200).json({
      success: true,
      message: 'All chat history has been successfully cleared.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get dashboard metrics & statistical activity
 * @route   GET /api/chat/dashboard
 * @access  Private
 */
const getDashboardMetrics = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch user chats
    const chats = await Chat.find({ userId });

    const totalChats = chats.length;
    let totalMessagesSent = 0;
    let totalResponsesGenerated = 0;

    chats.forEach((chat) => {
      chat.messages.forEach((msg) => {
        if (msg.sender === 'user') totalMessagesSent++;
        if (msg.sender === 'model') totalResponsesGenerated++;
      });
    });

    // Generate recent chats list (up to 5)
    const recentConversations = chats
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 5)
      .map((c) => ({
        _id: c._id,
        title: c.title,
        messageCount: c.messages.length,
        updatedAt: c.updatedAt,
      }));

    // Calculate weekly activity trends (last 7 days message counts)
    const weeklyActivity = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateString = d.toLocaleDateString('en-US', { weekday: 'short' });
      
      // Filter messages on that specific day
      let dayCount = 0;
      chats.forEach((chat) => {
        chat.messages.forEach((msg) => {
          const msgDate = new Date(msg.createdAt);
          if (
            msgDate.getFullYear() === d.getFullYear() &&
            msgDate.getMonth() === d.getMonth() &&
            msgDate.getDate() === d.getDate()
          ) {
            dayCount++;
          }
        });
      });

      weeklyActivity.push({
        day: dateString,
        count: dayCount,
      });
    }

    res.status(200).json({
      success: true,
      metrics: {
        totalChats,
        totalMessagesSent,
        totalResponsesGenerated,
        recentConversations,
        weeklyActivity,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
  getChatById,
  renameChat,
  deleteChat,
  clearAllHistory,
  getDashboardMetrics,
};
