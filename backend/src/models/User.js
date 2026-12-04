const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['generator', 'buyer'], required: true },
    organization: { type: String },
    location: { type: String },
    
    // Buyer preferences (only applicable if role === 'buyer')
    preferences: {
        wasteTypes: [{ type: String }],
        minQualityScore: { type: Number, default: 0 },
        demandLevel: { type: Number, default: 50 }, // 0-100
        quantityRequired: { type: Number, default: 0 }
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
