import express from 'express';
import DamageLog from '../models/DamageLog.js';
import Equipment from '../models/Equipment.js';
import { authenticate, requireInstructor } from '../middleware/auth.js';

const router = express.Router();

// GET /api/damage-logs
router.get('/', authenticate, async (req, res) => {
  try {
    const logs = await DamageLog.find().sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load damage logs' });
  }
});

// POST /api/damage-logs (Instructors or Students reporting damaged component/hardware)
router.post('/', authenticate, async (req, res) => {
  try {
    const {
      equipmentId,
      damagedComponent,
      severity,
      description,
      equipmentStatus,
    } = req.body;

    if (!equipmentId || !damagedComponent || !description) {
      return res.status(400).json({
        message: 'Equipment, damaged component, and incident description are required',
      });
    }

    const equipment = await Equipment.findById(equipmentId);
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    const validSeverity = ['Minor', 'Moderate', 'Critical'].includes(severity)
      ? severity
      : 'Moderate';

    const log = await DamageLog.create({
      equipmentId: equipment._id,
      equipmentName: equipment.name,
      department: equipment.department,
      roomNumber: equipment.roomNumber,
      damagedComponent: damagedComponent.trim(),
      severity: validSeverity,
      description: description.trim(),
      actionStatus: req.user.role === 'Instructor' && equipmentStatus === 'Maintenance'
        ? 'Under Repair'
        : 'Reported',
      reportedBy: req.user.fullName,
      reportedByRole: req.user.role,
    });

    // If instructor submits or severity is Critical, immediately update equipment availability
    if (req.user.role === 'Instructor' || validSeverity === 'Critical') {
      const targetStatus =
        equipmentStatus === 'Maintenance' ? 'Maintenance' : 'Damaged';
      equipment.status = targetStatus;
      equipment.damageReport = {
        damagedComponent: damagedComponent.trim(),
        severity: validSeverity,
        notes: description.trim(),
        reportedBy: req.user.fullName,
        reportedAt: new Date(),
      };
      await equipment.save();
    }

    res.status(201).json({ log, equipment });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to submit damage report' });
  }
});

// PATCH /api/damage-logs/:id (Instructor only - update repair state & restore equipment)
router.patch('/:id', authenticate, requireInstructor, async (req, res) => {
  try {
    const { actionStatus } = req.body;
    if (!['Reported', 'Under Repair', 'Resolved'].includes(actionStatus)) {
      return res.status(400).json({ message: 'Invalid action status' });
    }

    const log = await DamageLog.findById(req.params.id);
    if (!log) {
      return res.status(404).json({ message: 'Damage log not found' });
    }

    log.actionStatus = actionStatus;
    if (actionStatus === 'Resolved') {
      log.resolvedBy = req.user.fullName;
      log.resolvedAt = new Date();
    } else {
      log.resolvedBy = '';
      log.resolvedAt = null;
    }
    await log.save();

    // Sync parent equipment status
    const equipment = await Equipment.findById(log.equipmentId);
    if (equipment) {
      if (actionStatus === 'Resolved') {
        const remainingOpen = await DamageLog.countDocuments({
          equipmentId: equipment._id,
          _id: { $ne: log._id },
          actionStatus: { $ne: 'Resolved' },
        });
        if (remainingOpen === 0) {
          equipment.status = 'Available';
          equipment.damageReport = {
            damagedComponent: '',
            severity: 'None',
            notes: '',
            reportedBy: '',
            reportedAt: null,
          };
          await equipment.save();
        }
      } else {
        equipment.status =
          actionStatus === 'Under Repair' ? 'Maintenance' : 'Damaged';
        equipment.damageReport = {
          damagedComponent: log.damagedComponent,
          severity: log.severity,
          notes: log.description,
          reportedBy: log.reportedBy,
          reportedAt: log.createdAt,
        };
        await equipment.save();
      }
    }

    res.json({ log, equipment });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update damage log' });
  }
});

export default router;
