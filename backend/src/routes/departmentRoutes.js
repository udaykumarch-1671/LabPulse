import express from 'express';
import Department from '../models/Department.js';
import { authenticate, requireInstructor } from '../middleware/auth.js';

const router = express.Router();

// GET /api/departments (fetched from MongoDB)
router.get('/', authenticate, async (req, res) => {
  try {
    const departments = await Department.find().sort({
      displayOrder: 1,
      name: 1,
    });
    res.json(departments);
  } catch (err) {
    res
      .status(500)
      .json({ message: err.message || 'Failed to load departments from DB' });
  }
});

// POST /api/departments (Instructor only - add new lab/department to MongoDB)
router.post('/', authenticate, requireInstructor, async (req, res) => {
  try {
    const { name, shortLabel, defaultRoom, subjects } = req.body;
    if (!name || !defaultRoom) {
      return res
        .status(400)
        .json({ message: 'Department name and default room are required' });
    }

    const existing = await Department.findOne({ name: name.trim() });
    if (existing) {
      return res.status(409).json({ message: 'Department already exists' });
    }

    const count = await Department.countDocuments();
    const dept = await Department.create({
      name: name.trim(),
      shortLabel: (shortLabel || name).trim(),
      defaultRoom: defaultRoom.trim(),
      subjects: Array.isArray(subjects)
        ? subjects.map((s) => s.trim()).filter(Boolean)
        : [],
      displayOrder: count + 1,
    });

    res.status(201).json(dept);
  } catch (err) {
    res
      .status(500)
      .json({ message: err.message || 'Failed to create department' });
  }
});

export default router;
