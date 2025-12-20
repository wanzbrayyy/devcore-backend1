const mongoose = require('mongoose');

const marketItemSchema = mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  type: { type: String, required: true }, // 'badge', 'prompt'
  price: { type: Number, required: true },
  data: { type: String, required: true }, // Badge Name or Prompt Text
  icon: { type: String, default: 'box' } // FontAwesome Icon Name
});

module.exports = mongoose.model('MarketItem', marketItemSchema);
