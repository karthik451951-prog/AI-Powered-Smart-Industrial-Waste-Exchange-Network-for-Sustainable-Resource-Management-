const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema({
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'WasteListing', required: true },
    quantity: { type: Number, required: true },
    offeredPrice: { type: Number, required: true },
    message: { type: String },
    matchScore: { type: Number },
    
    status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
