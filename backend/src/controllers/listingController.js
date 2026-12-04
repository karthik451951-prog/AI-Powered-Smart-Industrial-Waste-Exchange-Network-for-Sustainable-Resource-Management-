const WasteListing = require('../models/WasteListing');
const User = require('../models/User');

const BASE_PRICES = {
    cardboard: 0.50,
    glass: 0.20,
    metal: 2.00,
    paper: 0.30,
    plastic: 0.80,
    trash: 0.05
};

const calculateQuality = (physical, cleanliness, reusability) => {
    const score = (physical * 0.40) + (cleanliness * 0.30) + (reusability * 0.30);
    let grade = 'Low';
    let multiplier = 0.50;
    
    if (score >= 80) {
        grade = 'High';
        multiplier = 1.00;
    } else if (score >= 50) {
        grade = 'Medium';
        multiplier = 0.75;
    }
    return { score, grade, multiplier };
};

const createListing = async (req, res) => {
    try {
        const { wasteType, quantity, physicalCondition, cleanliness, reusability, aiConfidence } = req.body;
        
        if (!req.file) {
            return res.status(400).json({ message: 'No image uploaded' });
        }

        const q = calculateQuality(Number(physicalCondition), Number(cleanliness), Number(reusability));
        const basePrice = BASE_PRICES[wasteType.toLowerCase()] || 0.10;
        const estimatedPrice = basePrice * Number(quantity) * q.multiplier;

        const listingData = {
            generator: req.user._id,
            wasteType,
            quantity: Number(quantity),
            imagePath: `/uploads/${req.file.filename}`,
            physicalCondition: Number(physicalCondition),
            cleanliness: Number(cleanliness),
            reusability: Number(reusability),
            qualityScore: q.score,
            qualityGrade: q.grade,
            estimatedPrice
        };

        if (aiConfidence && aiConfidence !== 'undefined' && aiConfidence !== 'null') {
            listingData.aiConfidence = Number(aiConfidence);
        }

        const listing = await WasteListing.create(listingData);

        res.status(201).json(listing);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getGeneratorListings = async (req, res) => {
    try {
        const listings = await WasteListing.find({ generator: req.user._id }).sort({ createdAt: -1 });
        res.json(listings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAllActiveListings = async (req, res) => {
    try {
        const listings = await WasteListing.find({ status: 'Active' }).populate('generator', 'name organization location').sort({ createdAt: -1 });
        res.json(listings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getListingById = async (req, res) => {
    try {
        const listing = await WasteListing.findById(req.params.id).populate('generator', 'name organization location');
        if (listing) {
            res.json(listing);
        } else {
            res.status(404).json({ message: 'Listing not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getRecommendations = async (req, res) => {
    try {
        const buyer = req.user;
        const listings = await WasteListing.find({ status: 'Active' }).populate('generator', 'name organization location');
        
        const prefs = buyer.preferences || {};
        const prefWasteTypes = prefs.wasteTypes || [];
        const minQuality = prefs.minQualityScore || 0;
        const demand = prefs.demandLevel || 50;
        const requiredQuantity = prefs.quantityRequired || 1;

        const scoredListings = listings.map(listing => {
            // C = Waste Type Compatibility
            let c = prefWasteTypes.includes(listing.wasteType.toLowerCase()) ? 100 : 0;
            if (prefWasteTypes.length === 0) c = 100; // No pref means all match

            // Q = Quality Compatibility
            let q = listing.qualityScore >= minQuality ? 100 : (listing.qualityScore / minQuality) * 100;
            
            // N = Quantity Compatibility
            let n = listing.quantity >= requiredQuantity ? 100 : (listing.quantity / requiredQuantity) * 100;
            
            // D = Demand Compatibility
            let d = demand; 
            
            // L = Location Compatibility
            let l = 50;
            if (buyer.location && listing.generator.location && buyer.location.toLowerCase() === listing.generator.location.toLowerCase()) {
                l = 100;
            }

            const matchScore = (0.30 * c) + (0.20 * q) + (0.20 * n) + (0.20 * d) + (0.10 * l);

            return {
                ...listing.toObject(),
                matchScore,
                c, q, n, d, l
            };
        });

        scoredListings.sort((a, b) => b.matchScore - a.matchScore);
        res.json(scoredListings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createListing,
    getGeneratorListings,
    getAllActiveListings,
    getListingById,
    getRecommendations
};
