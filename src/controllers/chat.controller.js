import Chat from "../models/chat.js";
import File from "../models/File.js";
import { askMLService } from "../services/python.service.js";
import { success, error } from "../utils/response.js";

// 🟩 ASK CHAT
export const askChat = async (req, res) => {
  try {
    const { query, fileId } = req.body;

    if (!query) return error(res, "Query required", 400);

    // (Optional) Check file access if fileId is provided
    if (fileId) {
      const file = await File.findById(fileId);
      if (!file) return error(res, "File not found", 404);
      if (file.userId.toString() !== req.user._id.toString()) {
        return error(res, "You cannot access this file", 403);
      }
    }

    // Call Python RAG Service
  // Call Python RAG Service
const mlRes = await askMLService(query, { fileId });


    const answer = mlRes.answer || "No answer";
    const sources = mlRes.sources || [];

    // Save chat history
    const chat = await Chat.create({
      userId: req.user._id,
      fileId: fileId || null,
      query,
      answer,
      sources,
    });

    return success(res, "Chat response", chat);
  } catch (err) {
    return error(res, err.message);
  }
};

// 🟩 GET HISTORY
export const getChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    const history = await Chat.find({ userId }).sort({ createdAt: -1 });

    return success(res, "Chat history fetched", history);
  } catch (err) {
    return error(res, err.message);
  }
};

// 🟩 DELETE SINGLE CHAT
export const deleteChat = async (req, res) => {
  try {
    const chatId = req.params.id;

    const chat = await Chat.findById(chatId);

    if (!chat) return error(res, "Chat not found", 404);

    if (chat.userId.toString() !== req.user._id.toString())
      return error(res, "Unauthorized", 403);

    await chat.deleteOne();

    return success(res, "Chat deleted");
  } catch (err) {
    return error(res, err.message);
  }
};

// 🟩 CLEAR ALL CHAT HISTORY
export const clearChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    await Chat.deleteMany({ userId });

    return success(res, "All chats cleared");
  } catch (err) {
    return error(res, err.message);
  }
};
