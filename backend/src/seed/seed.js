import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function runSeed() {
  await connectDB();
  await seedDatabase();
  await disconnectDB();
  console.log('MongoDB seeding completed.');
}

runSeed().catch((err) => {
  console.error('MongoDB seed failed:', err);
  process.exit(1);
});
