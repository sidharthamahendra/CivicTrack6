const express = require('express');
const multer = require('multer');
const path = require('path');
const Issue = require('../models/Issue');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Multer config for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Get all issues (user sees own, admin sees all)
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { reportedBy: req.user._id };
    const issues = await Issue.find(filter).populate('reportedBy', 'name email').sort({ createdAt: -1 });
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create issue (users only)
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    if (req.user.role === 'admin') return res.status(403).json({ message: 'Admins cannot report issues' });
    const { title, description, category, address, lat, lng } = req.body;
    const issue = await Issue.create({
      title,
      description,
      category,
      image: req.file ? '/uploads/' + req.file.filename : null,
      location: { address, lat: parseFloat(lat), lng: parseFloat(lng) },
      reportedBy: req.user._id
    });
    res.status(201).json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update issue status (admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const update = { status };
    if (adminNotes) update.adminNotes = adminNotes;
    if (status === 'resolved') update.resolvedAt = new Date();
    const issue = await Issue.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('reportedBy', 'name email');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single issue
router.get('/:id', protect, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id).populate('reportedBy', 'name email');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    if (req.user.role !== 'admin' && issue.reportedBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
