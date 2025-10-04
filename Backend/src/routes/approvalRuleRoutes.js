const express = require('express');
const {
  createApprovalRule,
  getApprovalRules,
  getApprovalRuleById,
  updateApprovalRule,
  deleteApprovalRule,
} = require('../controllers/approvalRuleController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');

const router = express.Router();

// All routes require authentication and ADMIN role
router.use(authMiddleware);
router.use(requireRole('ADMIN'));

// Approval rule routes
router.get('/', getApprovalRules);
router.post('/', createApprovalRule);
router.get('/:id', getApprovalRuleById);
router.put('/:id', updateApprovalRule);
router.delete('/:id', deleteApprovalRule);

module.exports = router;
