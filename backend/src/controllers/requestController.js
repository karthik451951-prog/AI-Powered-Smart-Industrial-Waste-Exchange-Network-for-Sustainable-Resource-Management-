const ExchangeRequest = require('../models/ExchangeRequest');
const WasteListing = require('../models/WasteListing');
const Transaction = require('../models/Transaction');

const createRequest = async (req, res) => {
    try {
        const { listingId, quantity, offeredPrice, message, matchScore } = req.body;
        
        const listing = await WasteListing.findById(listingId);
        if (!listing) return res.status(404).json({ message: 'Listing not found' });
        if (listing.status !== 'Active') return res.status(400).json({ message: 'Listing is not active' });

        // Check for duplicate requests from same buyer
        const existingReq = await ExchangeRequest.findOne({ buyer: req.user._id, listing: listingId, status: 'Pending' });
        if (existingReq) return res.status(400).json({ message: 'You already have a pending request for this listing' });

        const requestData = {
            buyer: req.user._id,
            listing: listingId,
            quantity: Number(quantity),
            offeredPrice: Number(offeredPrice),
            message
        };

        if (matchScore && matchScore !== 'undefined' && matchScore !== 'null') {
            requestData.matchScore = Number(matchScore);
        }

        const request = await ExchangeRequest.create(requestData);

        res.status(201).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getBuyerRequests = async (req, res) => {
    try {
        const requests = await ExchangeRequest.find({ buyer: req.user._id })
            .populate({ path: 'listing', populate: { path: 'generator', select: 'name organization' } })
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getGeneratorRequests = async (req, res) => {
    try {
        // Find listings owned by this generator
        const listings = await WasteListing.find({ generator: req.user._id }).select('_id');
        const listingIds = listings.map(l => l._id);

        const requests = await ExchangeRequest.find({ listing: { $in: listingIds } })
            .populate('buyer', 'name organization location')
            .populate('listing')
            .sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateRequestStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const request = await ExchangeRequest.findById(req.params.id).populate('listing');
        
        if (!request) return res.status(404).json({ message: 'Request not found' });
        
        // Verify generator owns the listing
        if (request.listing.generator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this request' });
        }

        request.status = status;
        await request.save();

        if (status === 'Accepted') {
            // Create Transaction
            const transaction = await Transaction.create({
                listing: request.listing._id,
                generator: req.user._id,
                buyer: request.buyer,
                wasteType: request.listing.wasteType,
                quantity: request.quantity,
                qualityScore: request.listing.qualityScore,
                qualityGrade: request.listing.qualityGrade,
                estimatedPrice: request.listing.estimatedPrice,
                offeredPrice: request.offeredPrice,
                matchScore: request.matchScore
            });

            // Update Listing Status
            request.listing.status = 'Exchanged'; // or 'Reserved' based on flow
            await request.listing.save();

            // Reject all other pending requests for this listing
            await ExchangeRequest.updateMany(
                { listing: request.listing._id, _id: { $ne: request._id } },
                { $set: { status: 'Rejected' } }
            );

            return res.json({ request, transaction });
        }

        res.json({ request });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createRequest,
    getBuyerRequests,
    getGeneratorRequests,
    updateRequestStatus
};
