const express = require('express');
const { 
  createUser, 
  changeUserRole, 
  assignManager, 
  getAllUsers,
  removeManager,
} = require('../controllers/userController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');

const router = express.Router();

// All routes require authentication and ADMIN role
router.use(authMiddleware);
router.use(requireRole('ADMIN'));

// User management routes
router.get('/', getAllUsers);
router.post('/', createUser);
router.put('/:id/role', changeUserRole);
router.post('/:id/manager', assignManager);
router.delete('/:id/manager/:managerId', removeManager);

module.exports = router;
