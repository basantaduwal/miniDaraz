import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { DEFAULT_PRODUCTS } from './server/utils/seedProducts.js';
import Product from './server/models/Product.js';
import User from './server/models/User.js';

dotenv.config();

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mini_daraz';
await mongoose.connect(uri);

let admin = await User.findOne({ role: 'Admin' });
if (!admin) {
  admin = await User.findOne();
}
if (!admin) {
  console.log('No user found in database — register a user first or start the server to auto-seed');
  await mongoose.disconnect();
  process.exit(1);
}

for (const { _id, ...p } of DEFAULT_PRODUCTS) {
  const existing = await Product.findOne({ name: p.name });
  if (existing) {
    console.log('Skipped (already exists):', p.name);
    continue;
  }
  await Product.create({ ...p, createdBy: admin._id });
  console.log('Added:', p.name);
}

await mongoose.disconnect();
