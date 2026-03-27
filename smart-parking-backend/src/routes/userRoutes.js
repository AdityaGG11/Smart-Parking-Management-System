const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.get('/test', userController.testUser);
router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);

module.exports = router;