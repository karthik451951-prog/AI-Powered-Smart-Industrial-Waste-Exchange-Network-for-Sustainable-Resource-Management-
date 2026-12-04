const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'WasteListing', required: true },
    generator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    
    wasteType: { type: String, required: true },
    quantity: { type: Number, required: true },
    
    qualityScore: { type: Number },
    qualityGrade: { type: String },
    
    estimatedPrice: { type: Number },
    offeredPrice: { type: Number, required: true },
    matchScore: { type: Number },
    
    status: { type: String, enum: ['Completed', 'Cancelled'], default: 'Completed' }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
