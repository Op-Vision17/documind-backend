// backend-node/src/services/python.service.js
import axios from "axios";

const ML_URL = process.env.ML_URL || "http://localhost:8000";
const ML_TOKEN = process.env.ML_SERVICE_TOKEN || ""; // set same token in ML .env

const axiosInstance = axios.create({
  baseURL: ML_URL,
  timeout: 30_000,
  headers: {
    "Content-Type": "application/json",
  },
});

async function postWithRetry(url, body, opts = {}, retries = 1) {
  try {
    return await axiosInstance.post(url, body, opts);
  } catch (err) {
    if (retries > 0) {
      console.warn(`Retrying ${url} due to error: ${err.message}`);
      return postWithRetry(url, body, opts, retries - 1);
    }
    throw err;
  }
}

export const ingestFileToML = async ({ fileId, fileUrl, originalName }) => {
  try {
    const body = {
      fileId,
      fileUrl,
      originalName,
    };

    const headers = {};
    if (ML_TOKEN) headers["x-service-token"] = ML_TOKEN;

    await postWithRetry("/ingest", body, { headers }, 1);

    return true;
  } catch (err) {
    console.error("Failed to call ML ingest:", err?.response?.data || err.message);
    // You can decide to update DB to failed here, or let ML call update-status
    return false;
  }
};

export const askMLService = async (query, opts = {}) => {
  try {
    const headers = {};
    if (ML_TOKEN) headers["x-service-token"] = ML_TOKEN;

    const res = await axiosInstance.post(
      "/answer",
      { query, ...opts },
      { headers }
    );

    return res.data;
  } catch (err) {
    console.error("askMLService error:", err?.response?.data || err.message);
    throw err;
  }
};
