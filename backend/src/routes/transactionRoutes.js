const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { 
    getMyTransactions, 
    getSustainabilityData 
} = require('../controllers/transactionController');

router.get('/', protect, getMyTransactions);
router.get('/sustainability', getSustainabilityData); // Open endpoint for dashboard

module.exports = router;
