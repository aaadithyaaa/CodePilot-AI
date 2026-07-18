const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  uploadProject,
  listProjects,
  getProject,
  deleteProject,
  downloadReport,
  renameProject,
} = require('../controllers/projectController');

router.post('/upload', protect, upload.single('project'), uploadProject);
router.get('/', protect, listProjects);
router.get('/:id', protect, getProject);
router.patch('/:id', protect, renameProject);
router.delete('/:id', protect, deleteProject);
router.get('/:id/report', protect, downloadReport);

module.exports = router;
