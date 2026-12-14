import mongoose from 'mongoose';
import Product from './server/models/Product.js';
import User from './server/models/User.js';

const products = [
  {
    name: 'Wireless Noise-Cancelling Headphones',
    description: 'Over-ear wireless headphones with active noise cancellation, 40-hour battery life and deep bass sound.',
    price: 8999,
    category: 'Electronics',
    stock: 25,
    image: '/uploads/headphones.jpg',
  },
  {
    name: 'Smart Watch',
    description: 'Fitness smartwatch with heart-rate and sleep tracking, bright always-on display and 7-day battery life.',
    price: 12499,
    category: 'Electronics',
    stock: 18,
    image: '/uploads/smartwatch.jpg',
  },
  {
    name: 'Cotton Crew-Neck T-Shirt',
    description: '100% combed cotton t-shirt with a regular fit. Soft, breathable and pre-shrunk for everyday wear.',
    price: 1499,
    category: 'Clothing',
    stock: 100,
    image: '/uploads/tshirt.jpg',
  },
  {
    name: 'Leather Biker Jacket',
    description: 'Premium leather biker jacket with quilted shoulders, zip pockets and a warm inner lining.',
    price: 5999,
    category: 'Clothing',
    stock: 30,
    image: '/uploads/jacket.jpg',
  },
  {
    name: 'Running Sneakers',
    description: 'Lightweight running shoes with a cushioned sole and breathable mesh upper for daily training.',
    price: 5499,
    category: 'Footwear',
    stock: 40,
    image: '/uploads/sneakers.jpg',
  },
  {
    name: 'Casual Canvas Sneakers',
    description: 'Everyday low-top canvas sneakers with a cushioned insole and durable rubber outsole.',
    price: 2999,
    category: 'Footwear',
    stock: 35,
    image: '/uploads/shoes.jpg',
  },
  {
    name: 'Modern Floor Lamp',
    description: 'Minimalist metal floor lamp with an adjustable head — ideal reading light for living room or bedroom.',
    price: 2499,
    category: 'Home & Kitchen',
    stock: 20,
    image: '/uploads/lamp.jpg',
  },
  {
    name: 'Enamel Cookware Set',
    description: '5-piece enamel-coated cookware set including a stockpot, saucepan and frying pan. Easy to clean, stove-safe.',
    price: 6799,
    category: 'Home & Kitchen',
    stock: 15,
    image: '/uploads/kitchen.jpg',
  },
];

await mongoose.connect('mongodb://127.0.0.1:27017/mini_daraz');

const admin = await User.findOne({ role: 'Admin' });
if (!admin) {
  console.log('No Admin user found — cannot attribute products');
  process.exit(1);
}

for (const p of products) {
  const existing = await Product.findOne({ name: p.name });
  if (existing) {
    console.log('Skipped (already exists):', p.name);
    continue;
  }
  await Product.create({ ...p, createdBy: admin._id });
  console.log('Added:', p.name);
}

await mongoose.disconnect();
