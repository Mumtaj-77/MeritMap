const express = require('express');
const scholarshipController = require('../controllers/scholarshipController');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, scholarshipController.saveMatch);
router.get('/', requireAuth, scholarshipController.listMatches);

module.exports = router;