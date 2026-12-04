const Transaction = require('../models/Transaction');

const getMyTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({
            $or: [{ generator: req.user._id }, { buyer: req.user._id }]
        })
        .populate('generator', 'name organization')
        .populate('buyer', 'name organization')
        .populate('listing')
        .sort({ createdAt: -1 });
        
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getSustainabilityData = async (req, res) => {
    try {
        const transactions = await Transaction.find({ status: 'Completed' });
        
        let totalWasteExchanged = 0;
        let categories = {};

        transactions.forEach(t => {
            totalWasteExchanged += t.quantity;
            if (!categories[t.wasteType]) {
                categories[t.wasteType] = 0;
            }
            categories[t.wasteType] += t.quantity;
        });

        // Simplified estimate for CO2 diverted (arbitrary factors for academic project)
        // e.g., kg CO2 equivalent saved per kg of material recycled
        const co2Factors = {
            cardboard: 3.1,
            glass: 0.3,
            metal: 4.2,
            paper: 2.8,
            plastic: 1.5,
            trash: 0.1
        };

        let estimatedCo2Saved = 0;
        for (const [type, qty] of Object.entries(categories)) {
            const factor = co2Factors[type.toLowerCase()] || 0.1;
            estimatedCo2Saved += (qty * factor);
        }

        res.json({
            totalTransactions: transactions.length,
            totalWasteExchanged,
            estimatedCo2Saved: estimatedCo2Saved.toFixed(2),
            categories
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMyTransactions,
    getSustainabilityData
};
