// backend/scripts/addViewsField.js
import mongoose from 'mongoose';
import Property from '../models/Property.mjs';
import dotenv from 'dotenv';
dotenv.config();

const addViews = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Sirf jinke paas views nahi, unko 0 set karo
    const result = await Property.updateMany(
      { views: { $exists: false } },
      { $set: { views: 0 } }
    );

    console.log(`Updated ${result.modifiedCount} properties`);

    // Ek sample property check
    const sample = await Property.findOne();
    console.log('Sample property views:', sample.views);

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};



addViews();