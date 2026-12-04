const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { 
    createRequest, 
    getBuyerRequests, 
    getGeneratorRequests,
    updateRequestStatus 
} = require('../controllers/requestController');

router.post('/', protect, authorize('buyer'), createRequest);
router.get('/buyer', protect, authorize('buyer'), getBuyerRequests);
router.get('/generator', protect, authorize('generator'), getGeneratorRequests);
router.put('/:id', protect, authorize('generator'), updateRequestStatus);

module.exports = router;
