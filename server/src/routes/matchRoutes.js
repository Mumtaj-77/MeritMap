const express = require('express');
const scholarshipController = require('../controllers/scholarshipController');

const router = express.Router();

router.post('/', scholarshipController.saveMatch);
router.get('/', scholarshipController.listMatches);

module.exports = router;
