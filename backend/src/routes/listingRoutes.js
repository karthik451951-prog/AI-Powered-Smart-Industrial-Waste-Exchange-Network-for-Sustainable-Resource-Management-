const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect, authorize } = require('../middleware/authMiddleware');
const { 
    createListing, 
    getGeneratorListings, 
    getAllActiveListings,
    getListingById,
    getRecommendations
} = require('../controllers/listingController');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, UPLOADS_DIR);
    },
    filename(req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const checkFileType = (file, cb) => {
    const filetypes = /jpg|jpeg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = /image\/(jpeg|jpg|png|webp)/.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Images only! Accepted formats: jpg, jpeg, png, webp'));
    }
};

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    },
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB max
});

router.route('/')
    .post(protect, authorize('generator'), upload.single('image'), createListing)
    .get(protect, getAllActiveListings);

router.get('/my-listings', protect, authorize('generator'), getGeneratorListings);
router.get('/recommendations', protect, authorize('buyer'), getRecommendations);
router.get('/:id', protect, getListingById);

module.exports = router;
