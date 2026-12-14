import crypto from 'crypto';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import User from '../models/User.js';

const SEED_VERSION = 2;

export const DEFAULT_PRODUCTS = [
  {
    _id: '660000000000000000000001',
    name: 'Wireless Noise-Cancelling Headphones',
    description:
      'Over-ear wireless headphones with hybrid active noise cancellation, 40-hour battery life, and memory-foam ear cushions for all-day studio or travel comfort.',
    price: 8999,
    category: 'Electronics',
    stock: 25,
    image: '/public/products/headphones.jpg',
  },
  {
    _id: '660000000000000000000002',
    name: 'Titanium Fitness Smartwatch',
    description:
      'Lightweight titanium smartwatch with continuous heart-rate and sleep tracking, sapphire glass display, and 7-day battery endurance on a woven sport band.',
    price: 12499,
    category: 'Electronics',
    stock: 18,
    image: '/public/products/smartwatch.jpg',
  },
  {
    _id: '660000000000000000000003',
    name: 'Compact Mechanical Keyboard',
    description:
      '75% wireless mechanical keyboard machined from anodized aluminum with tactile switches, hot-swappable PCB, and PBT keycaps.',
    price: 7499,
    category: 'Electronics',
    stock: 22,
    image: '/public/products/keyboard.jpg',
  },
  {
    _id: '660000000000000000000004',
    name: 'Heavyweight Organic Cotton Tee',
    description:
      '260gsm combed organic cotton crew-neck t-shirt with a relaxed boxy drape, reinforced collar ribbing, and pre-shrunk garment wash.',
    price: 1499,
    category: 'Clothing',
    stock: 80,
    image: '/public/products/tshirt.jpg',
  },
  {
    _id: '660000000000000000000005',
    name: 'Espresso Canvas Chore Jacket',
    description:
      'Tailored 12oz brushed cotton canvas work jacket featuring twin utility chest pockets, contrast bar-tack stitching, and corozo nut buttons.',
    price: 5999,
    category: 'Clothing',
    stock: 30,
    image: '/public/products/jacket.jpg',
  },
  {
    _id: '660000000000000000000006',
    name: 'Minimalist Leather Court Sneakers',
    description:
      'Low-top full-grain leather and suede court sneakers built on a cushioned cupsole for versatile everyday wear.',
    price: 5499,
    category: 'Footwear',
    stock: 40,
    image: '/public/products/sneakers.jpg',
  },
  {
    _id: '660000000000000000000007',
    name: 'Ceramic Pour-Over Coffee Set',
    description:
      'Hand-glazed stoneware V60 dripper paired with a heat-retaining glass and ceramic server carafe for balanced manual brewing.',
    price: 3899,
    category: 'Home & Kitchen',
    stock: 24,
    image: '/public/products/pourover.jpg',
  },
  {
    _id: '660000000000000000000008',
    name: 'Elements of Quiet Form',
    description:
      'Linen-bound hardcover monograph exploring contemporary industrial design, spatial architecture, and enduring everyday objects.',
    price: 2199,
    category: 'Books',
    stock: 35,
    image: '/public/products/designbook.jpg',
  },
  {
    _id: '660000000000000000000009',
    name: 'Acoustic Fabric Bluetooth Speaker',
    description:
      '360-degree portable wireless speaker wrapped in woven charcoal acoustic mesh with a machined brass rotary volume dial and 18-hour playback.',
    price: 6999,
    category: 'Electronics',
    stock: 28,
    image: '/public/products/speaker.jpg',
  },
  {
    _id: '660000000000000000000010',
    name: 'Articulated LED Architect Desk Lamp',
    description:
      'Anodized matte-black aluminum desk lamp featuring dual-axis balance joints, glare-free warm-to-neutral dimming, and braided cord.',
    price: 4599,
    category: 'Electronics',
    stock: 19,
    image: '/public/products/desklamp.jpg',
  },
  {
    _id: '660000000000000000000011',
    name: 'Heavyweight Fleece Pullover Hoodie',
    description:
      '420gsm brushed slate-navy organic cotton fleece hoodie with double-lined hood, ribbed side gussets, and concealed kangaroo pocket.',
    price: 3499,
    category: 'Clothing',
    stock: 55,
    image: '/public/products/hoodie.jpg',
  },
  {
    _id: '660000000000000000000012',
    name: 'Raw Indigo Selvedge Denim Jeans',
    description:
      '14oz Japanese red-line selvedge denim cut in a clean straight-tapered silhouette with copper rivets and tucked belt loops.',
    price: 4999,
    category: 'Clothing',
    stock: 32,
    image: '/public/products/denim.jpg',
  },
  {
    _id: '660000000000000000000013',
    name: 'Cognac Leather Chelsea Boots',
    description:
      'Goodyear-welted full-grain cognac calfskin Chelsea boots with woven pull tabs, breathable leather lining, and storm-ready lugged soles.',
    price: 9499,
    category: 'Footwear',
    stock: 16,
    image: '/public/products/boots.jpg',
  },
  {
    _id: '660000000000000000000014',
    name: 'Espresso Suede Penny Loafers',
    description:
      'Hand-stitched water-repellent calf suede penny loafers featuring an unlined supple vamp and stacked leather heel.',
    price: 7899,
    category: 'Footwear',
    stock: 20,
    image: '/public/products/loafers.jpg',
  },
  {
    _id: '660000000000000000000015',
    name: 'Walnut & Matte Gooseneck Kettle',
    description:
      'Precision variable-temperature electric pour-over kettle in matte obsidian steel with an ergonomic solid walnut handle and hold timer.',
    price: 5299,
    category: 'Home & Kitchen',
    stock: 21,
    image: '/public/products/kettle.jpg',
  },
  {
    _id: '660000000000000000000016',
    name: 'Linen Dot-Grid Studio Notebook Set',
    description:
      'Lay-flat terracotta linen hardcover dot-grid journal paired with a balanced solid brass rollerball pen for daily notes and sketches.',
    price: 1699,
    category: 'Books',
    stock: 45,
    image: '/public/products/notebook.jpg',
  },
];

export const filterOfflineProducts = ({ keyword, category, minPrice, maxPrice } = {}) => {
  return DEFAULT_PRODUCTS.filter((p) => {
    if (keyword && keyword.trim()) {
      const q = keyword.trim().toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (category && category.trim()) {
      if (p.category.toLowerCase() !== category.trim().toLowerCase()) {
        return false;
      }
    }
    if (minPrice !== undefined && minPrice !== '' && Number(p.price) < Number(minPrice)) {
      return false;
    }
    if (maxPrice !== undefined && maxPrice !== '' && Number(p.price) > Number(maxPrice)) {
      return false;
    }
    return true;
  });
};

export const findOfflineProductById = (id) => {
  return DEFAULT_PRODUCTS.find((p) => p._id === id) || null;
};

export const seedDefaultProducts = async () => {
  try {
    const metaCol = mongoose.connection.collection('seed_meta');
    const meta = await metaCol.findOne({ _id: 'starter_catalog' });
    if (meta && meta.version >= SEED_VERSION) {
      return;
    }

    let curator = await User.findOne({ role: 'Admin' });
    if (!curator) {
      curator = await User.findOne();
    }
    if (!curator) {
      curator = await User.create({
        name: 'Store Curator',
        email: 'curator@minidaraz.local',
        password: crypto.randomBytes(32).toString('hex'),
        role: 'Admin',
      });
    }

    const existingNames = new Set(
      (await Product.find({}, 'name').lean()).map((p) => p.name)
    );

    const missingDocs = DEFAULT_PRODUCTS
      .filter((p) => !existingNames.has(p.name))
      .map(({ _id, ...product }) => ({
        ...product,
        createdBy: curator._id,
      }));

    if (missingDocs.length > 0) {
      await Product.insertMany(missingDocs);
      console.log(`Seeded ${missingDocs.length} starter products into catalog`);
    }

    await metaCol.updateOne(
      { _id: 'starter_catalog' },
      { $set: { version: SEED_VERSION, updatedAt: new Date() } },
      { upsert: true }
    );
  } catch (error) {
    console.warn(`Starter product seeding skipped (${error.message})`);
  }
};
