import File from "../models/File.js";
import { success, error } from "../utils/response.js";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import axios from "axios";
import config from "../config/env.js";

// Supabase setup
console.log("SUPABASE_URL:", config.SUPABASE_URL);
console.log("SUPABASE_SERVICE_KEY:", config.SUPABASE_SERVICE_KEY ? "***SET***" : "MISSING");

const supabase = createClient(
  config.SUPABASE_URL,
  config.SUPABASE_SERVICE_KEY
);
const BUCKET = config.SUPABASE_BUCKET;

export const uploadFileHandler = async (req, res) => {
  try {
    if (!req.file) return error(res, "No file uploaded", 400);

    const userId = req.user._id;
    const localPath = req.file.path;                // temporary local file
    const originalName = req.file.originalname;
    const size = req.file.size;
    const remoteFileName = `${Date.now()}-${originalName}`;

    // 1) Upload file to Supabase Storage
    const fileStream = fs.createReadStream(localPath);

    const { data, error: uploadErr } = await supabase.storage
      .from(BUCKET)
      .upload(remoteFileName, fileStream, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadErr) {
      console.error("Supabase upload error:", uploadErr);
      return error(res, "Failed to upload to storage", 500);
    }

    // 2) Create a temporary signed URL (for ML service to download)
    const { data: signed, error: signedErr } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(remoteFileName, 60 * 60); // valid for 1 hour

    if (signedErr) {
      console.error("Signed URL error:", signedErr);
      return error(res, "Failed to generate file URL", 500);
    }

    const fileUrl = signed.signedUrl; // Note: it's signedUrl, not signedURL

    // 3) Save file metadata in MongoDB
    const newFile = await File.create({
      userId,
      fileName: remoteFileName,
      originalName,
      filePath: fileUrl,        // now storing Supabase file URL
      size,
      status: "processing",
    });

    // 4) Delete temp local file
    fs.unlink(localPath, (err) => {
      if (err) console.warn("Failed to delete temp file:", err);
    });

    // 5) Call ML ingest service
    await axios.post(`${process.env.ML_URL}/ingest`, {
      fileId: newFile._id,
      fileUrl,
      originalName,
    });

    return success(res, "File uploaded & ingestion started", {
      fileId: newFile._id,
      originalName,
      status: "processing",
    });
  } catch (err) {
    console.error(err);
    return error(res, err.message);
  }
};

export const uploadStatusUpdate = async (req, res) => {
  try {
    const { fileId, status, pages, errorMessage } = req.body;

    if (!fileId || !status) {
      return error(res, "fileId and status required", 400);
    }

    const file = await File.findById(fileId);
    if (!file) return error(res, "File not found", 404);

    file.status = status;
    if (pages) file.pages = pages;
    if (errorMessage) file.errorMessage = errorMessage;

    await file.save();

    return success(res, "File status updated", file);
  } catch (err) {
    return error(res, err.message);
  }
};

export const getUserFiles = async (req, res) => {
  try {
    const userId = req.user._id;

    const files = await File.find({ userId }).sort({ createdAt: -1 });

    return success(res, "User files fetched", files);
  } catch (err) {
    return error(res, err.message);
  }
};