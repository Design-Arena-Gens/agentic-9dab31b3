import mongoose from 'mongoose';
import User from '../lib/models/User';
import Product from '../lib/models/Product';
import { hashPassword, generateAffiliateId } from '../lib/utils/auth';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/netweave';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('Cleared existing data');

    const adminPassword = await hashPassword('admin123');
    const admin = new User({
      email: 'admin@netweave.com',
      password: adminPassword,
      name: 'Admin User',
      affiliateId: generateAffiliateId(),
      role: 'admin',
      isActive: true,
    });
    await admin.save();
    console.log('Created admin user:', admin.email);

    const products = [
      {
        name: 'Digital Marketing Masterclass',
        description: 'Complete course on digital marketing strategies and techniques',
        price: 199.99,
        type: 'digital',
        category: 'Education',
        commission: {
          level1: 50,
          level2: 30,
          level3: 20,
          level4: 15,
          level5: 10,
        },
        isActive: true,
      },
      {
        name: 'Premium E-book Bundle',
        description: 'Collection of 10 bestselling business e-books',
        price: 49.99,
        type: 'digital',
        category: 'Books',
        commission: {
          level1: 40,
          level2: 25,
          level3: 15,
          level4: 10,
          level5: 5,
        },
        isActive: true,
      },
      {
        name: 'Wellness Supplement Pack',
        description: 'Premium health supplements for optimal wellness',
        price: 89.99,
        type: 'physical',
        category: 'Health',
        stock: 100,
        commission: {
          level1: 35,
          level2: 20,
          level3: 15,
          level4: 10,
          level5: 5,
        },
        isActive: true,
      },
    ];

    for (const productData of products) {
      const product = new Product(productData);
      await product.save();
      console.log('Created product:', product.name);
    }

    console.log('Seed completed successfully!');
    console.log('\nAdmin credentials:');
    console.log('Email: admin@netweave.com');
    console.log('Password: admin123');

    await mongoose.disconnect();
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
