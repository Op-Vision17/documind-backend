import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  askChat,
  getChatHistory,
  deleteChat,
  clearChatHistory,
} from "../controllers/chat.controller.js";

const router = express.Router();

router.post("/", protect, askChat);  // ask question
router.get("/history", protect, getChatHistory);
router.delete("/:id", protect, deleteChat);
router.delete("/", protect, clearChatHistory);

export default router;
