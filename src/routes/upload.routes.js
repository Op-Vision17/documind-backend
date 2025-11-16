import express from "express";
import multer from "multer";
import { protect } from "../middleware/auth.middleware.js";

import { 
  uploadFileHandler, 
  uploadStatusUpdate,
  getUserFiles
} from "../controllers/upload.controller.js";

const router = express.Router();

// multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + file.originalname;
    cb(null, unique);
  },
});

const upload = multer({ storage });

router.post("/", protect, upload.single("file"), uploadFileHandler);

// ML will call this
router.post("/update-status", uploadStatusUpdate);

// User listing
router.get("/list", protect, getUserFiles);

export default router;
