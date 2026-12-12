import express from 'express';
import Equipment from '../models/Equipment.js';
import DamageLog from '../models/DamageLog.js';
import { authenticate, requireInstructor } from '../middleware/auth.js';

const router = express.Router();

// GET /api/equipment
router.get('/', authenticate, async (req, res) => {
  try {
    const { category, department, status, search } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (department && department !== 'All') {
      filter.department = department;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { department: regex },
        { roomNumber: regex },
        { labRoom: regex },
        { relatedSubject: regex },
        { specs: regex },
      ];
    }

    const equipment = await Equipment.find(filter).sort({ createdAt: 1 });
    res.json(equipment);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load equipment' });
  }
});

// POST /api/equipment (Instructor only)
router.post('/', authenticate, requireInstructor, async (req, res) => {
  try {
    const {
      name,
      department,
      roomNumber,
      labRoom,
      relatedSubject,
      category,
      specs,
    } = req.body;

    if (!name || !department || !roomNumber || !relatedSubject || !category) {
      return res.status(400).json({
        message:
          'Equipment name, department, room number, related subject, and category are required',
      });
    }

    const computedLabRoom =
      labRoom && labRoom.trim()
        ? labRoom.trim()
        : `${department.trim()} - Room ${roomNumber.trim()}`;

    const item = await Equipment.create({
      name: name.trim(),
      department: department.trim(),
      roomNumber: roomNumber.trim(),
      labRoom: computedLabRoom,
      relatedSubject: relatedSubject.trim(),
      category,
      specs: specs ? specs.trim() : '',
      status: 'Available',
      createdBy: req.user._id,
    });

    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to add equipment' });
  }
});

// PATCH /api/equipment/:id/status (Instructor only - supports Available, Maintenance, Damaged)
router.patch('/:id/status', authenticate, requireInstructor, async (req, res) => {
  try {
    const item = await Equipment.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    const { status, damagedComponent, severity, notes } = req.body;
    const nextStatus =
      status || (item.status === 'Available' ? 'Maintenance' : 'Available');

    if (!['Available', 'Maintenance', 'Damaged'].includes(nextStatus)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    item.status = nextStatus;

    if (nextStatus === 'Available') {
      item.damageReport = {
        damagedComponent: '',
        severity: 'None',
        notes: '',
        reportedBy: '',
        reportedAt: null,
      };
      await DamageLog.updateMany(
        { equipmentId: item._id, actionStatus: { $ne: 'Resolved' } },
        {
          $set: {
            actionStatus: 'Resolved',
            resolvedBy: req.user.fullName,
            resolvedAt: new Date(),
          },
        }
      );
    } else {
      const comp = (damagedComponent || '').trim() ||
        (nextStatus === 'Damaged' ? 'Hardware / Subsystem Fault' : 'Preventive Maintenance');
      const sev = ['Minor', 'Moderate', 'Critical'].includes(severity)
        ? severity
        : nextStatus === 'Damaged'
          ? 'Critical'
          : 'Moderate';
      const desc =
        (notes || '').trim() ||
        (nextStatus === 'Damaged'
          ? 'Marked as damaged by lab instructor.'
          : 'Scheduled inspection or calibration.');

      item.damageReport = {
        damagedComponent: comp,
        severity: sev,
        notes: desc,
        reportedBy: req.user.fullName,
        reportedAt: new Date(),
      };

      await DamageLog.create({
        equipmentId: item._id,
        equipmentName: item.name,
        department: item.department,
        roomNumber: item.roomNumber,
        damagedComponent: comp,
        severity: sev,
        description: desc,
        actionStatus: nextStatus === 'Damaged' ? 'Reported' : 'Under Repair',
        reportedBy: req.user.fullName,
        reportedByRole: 'Instructor',
      });
    }

    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update equipment status' });
  }
});

// DELETE /api/equipment/:id (Instructor only)
router.delete('/:id', authenticate, requireInstructor, async (req, res) => {
  try {
    const deleted = await Equipment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Equipment not found' });
    }
    res.json({ message: 'Equipment deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete equipment' });
  }
});

export default router;
