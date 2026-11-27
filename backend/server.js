const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const app = require('./src/app');
const { connectDB } = require('./src/config/db');

const PORT = Number(process.env.PORT) || 3000;

async function start() {
  await connectDB(process.env.MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

start();
