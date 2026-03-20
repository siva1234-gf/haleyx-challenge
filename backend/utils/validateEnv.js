/**
 * utils/validateEnv.js
 *
 * Validates that all required environment variables are present at startup.
 * Fails fast with a clear message rather than dying deep inside the app with
 * a cryptic error.
 *
 * Call this BEFORE connectDB() and app.listen() in server.js.
 */

const REQUIRED_VARS = ['MONGO_URI', 'PORT', 'NODE_ENV'];

const validateEnv = () => {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(
      `\n[FATAL] Missing required environment variable(s): ${missing.join(', ')}\n` +
      `        Copy .env.example to .env and fill in the missing values.\n`
    );
    process.exit(1);
  }
};

module.exports = validateEnv;
