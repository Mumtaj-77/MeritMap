const express = require('express');
const adminAuth = require('../middleware/adminAuth');
const scholarshipController = require('../controllers/scholarshipController');

const router = express.Router();

router.get('/', scholarshipController.listScholarships);
router.get('/stats', scholarshipController.getScholarshipStats);
router.post('/match', scholarshipController.matchScholarships);
router.post('/', adminAuth, scholarshipController.createScholarship);
router.get('/:id', scholarshipController.getScholarship);
router.put('/:id', adminAuth, scholarshipController.updateScholarship);
router.delete('/:id', adminAuth, scholarshipController.deleteScholarship);

module.exports = router;
