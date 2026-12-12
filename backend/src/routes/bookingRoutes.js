import express from 'express';
import Booking from '../models/Booking.js';
import Equipment from '../models/Equipment.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

const PRIORITY_RANK = { Urgent: 3, High: 2, Normal: 1 };

// GET /api/bookings
router.get('/', authenticate, async (req, res) => {
  try {
    const filter =
      req.user.role === 'Instructor' ? {} : { userId: req.user._id };

    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    // Sort pending priority requests toward the top for instructors
    bookings.sort((a, b) => {
      if (a.status === 'Pending' && b.status !== 'Pending') return -1;
      if (a.status !== 'Pending' && b.status === 'Pending') return 1;
      const pDiff = (PRIORITY_RANK[b.priority] || 1) - (PRIORITY_RANK[a.priority] || 1);
      if (pDiff !== 0) return pDiff;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load bookings' });
  }
});

// POST /api/bookings
router.post('/', authenticate, async (req, res) => {
  try {
    const {
      equipmentId,
      studentName,
      usn,
      subjectName,
      priority,
      date,
      timeSlot,
      purpose,
    } = req.body;

    if (
      !equipmentId ||
      !studentName ||
      !usn ||
      !subjectName ||
      !date ||
      !timeSlot ||
      !purpose
    ) {
      return res.status(400).json({ message: 'All booking fields are required' });
    }

    const equipment = await Equipment.findById(equipmentId);
    if (!equipment) {
      return res.status(404).json({ message: 'Selected equipment not found' });
    }

    if (equipment.status !== 'Available') {
      return res.status(400).json({
        message: `Cannot book equipment currently marked as ${equipment.status}`,
      });
    }

    const conflict = await Booking.findOne({
      equipmentId,
      date,
      timeSlot,
      status: { $in: ['Pending', 'Approved'] },
    });

    if (conflict) {
      return res.status(409).json({
        message: `Slot ${timeSlot} on ${date} is already reserved for this resource`,
      });
    }

    const validPriority = ['Normal', 'High', 'Urgent'].includes(priority)
      ? priority
      : 'Normal';

    const booking = await Booking.create({
      equipmentId: equipment._id,
      equipmentName: equipment.name,
      department: equipment.department,
      roomNumber: equipment.roomNumber,
      labRoom: equipment.labRoom,
      subjectName: subjectName.trim(),
      priority: validPriority,
      userId: req.user._id,
      studentName: studentName.trim(),
      usn: usn.trim(),
      date,
      timeSlot,
      purpose: purpose.trim(),
      status: 'Pending',
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create booking' });
  }
});

// PATCH /api/bookings/:id/status
router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (req.user.role === 'Student') {
      if (booking.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to modify this booking' });
      }
      if (status !== 'Cancelled') {
        return res.status(403).json({ message: 'Students can only cancel their own bookings' });
      }
      booking.status = 'Cancelled';
    } else {
      if (!['Approved', 'Rejected', 'Pending', 'Cancelled'].includes(status)) {
        return res.status(400).json({ message: 'Invalid booking status' });
      }
      booking.status = status;
      booking.reviewedBy = req.user.fullName;
    }

    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update booking' });
  }
});

// DELETE /api/bookings/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const isOwner = booking.userId.toString() === req.user._id.toString();
    if (req.user.role !== 'Instructor' && !isOwner) {
      return res.status(403).json({ message: 'Not authorized to delete this booking' });
    }

    await booking.deleteOne();
    res.json({ message: 'Booking deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete booking' });
  }
});

export default router;
