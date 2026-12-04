const mongoose = require('mongoose');

const wasteListingSchema = new mongoose.Schema({
    generator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    wasteType: { type: String, required: true },
    imagePath: { type: String },
    quantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'] },
    
    // Quality factors (0-100)
    physicalCondition: { type: Number, required: true, min: 0, max: 100 },
    cleanliness: { type: Number, required: true, min: 0, max: 100 },
    reusability: { type: Number, required: true, min: 0, max: 100 },
    
    qualityScore: { type: Number },
    qualityGrade: { type: String, enum: ['High', 'Medium', 'Low'] },
    
    estimatedPrice: { type: Number },
    aiConfidence: { type: Number },
    
    status: { type: String, enum: ['Active', 'Reserved', 'Exchanged', 'Inactive'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('WasteListing', wasteListingSchema);
