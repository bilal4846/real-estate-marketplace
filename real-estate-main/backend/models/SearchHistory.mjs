// backend/models/SearchHistory.mjs   ← Ye file bana hai na?
import mongoose from 'mongoose';

const searchHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  query: { type: String, required: true },           // jaise "3 bedroom house in DHA"
  filters: { type: Object, default: {} },            // { bedrooms: 3, location: "DHA", priceMax: 5000000 }
  createdAt: { type: Date, default: Date.now, expires: 2592000 } // 30 din baad auto delete
});

export default mongoose.model('SearchHistory', searchHistorySchema);