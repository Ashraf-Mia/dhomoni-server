import app from "./app.js";
import config from "./config/index.js";
import { connectDB } from "./config/db.js";

const main = async () => {
  await connectDB();
  console.log("MongoDB connected");

  app.listen(config.port, () => {
    console.log(`Server running on http://localhost:${config.port}`);
  });
};

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
