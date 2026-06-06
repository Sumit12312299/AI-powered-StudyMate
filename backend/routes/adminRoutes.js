const express = require('express');
const router = express.Router();
const {
  getUsers,
  deleteUser,
  getAllDocuments,
  getSystemStats,
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

router.get('/users', protect, admin, getUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/notes', protect, admin, getAllDocuments);
router.get('/stats', protect, admin, getSystemStats);

module.exports = router;
