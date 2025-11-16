// MUST be first - load environment variables before anything else
import "./config/env.js";

import app from "./app.js";
import { connectDB } from "./config/db.js";

connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Node Server running on port ${PORT}`);
});