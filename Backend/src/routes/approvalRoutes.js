const express = require('express');
const {
  getMyPendingApprovals,
  approveOrRejectExpense,
  getMyApprovalHistory,
} = require('../controllers/approvalController');
const { authMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Approval routes
router.get('/', getMyPendingApprovals);
router.get('/history', getMyApprovalHistory);
router.put('/:expenseId', approveOrRejectExpense);

module.exports = router;
