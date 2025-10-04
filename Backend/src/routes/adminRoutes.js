const express = require('express');
const {
  getAllCompanyExpenses,
  overrideExpenseApproval,
  getDashboardStats,
} = require('../controllers/adminController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');

const router = express.Router();

// All routes require authentication and ADMIN role
router.use(authMiddleware);
router.use(requireRole('ADMIN'));

// Admin dashboard routes
router.get('/dashboard/stats', getDashboardStats);
router.get('/expenses', getAllCompanyExpenses);
router.put('/expenses/:id/override', overrideExpenseApproval);

module.exports = router;
