const { validateEnv } = require("./config/env");
validateEnv();

const connectDB = require("./config/db");
const app = require("./app");

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`server running on port ${PORT} (${process.env.NODE_ENV})`);
  });
}

start();
