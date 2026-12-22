require("dotenv").config();

// Fail at startup, with a clear message, if a required setting is missing.
for (const name of ["MONGO_URI", "JWT_SECRET"]) {
  if (!process.env[name]) {
    console.error(`Missing environment variable ${name}. See backend/.env.example`);
    process.exit(1);
  }
}

module.exports = {
  port: process.env.PORT || 5001,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  // Comma-separated list of frontend addresses allowed to call this API.
  corsOrigins: (process.env.CORS_ORIGIN || "http://localhost:5173").split(","),
};
