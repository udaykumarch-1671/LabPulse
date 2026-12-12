import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Equipment from '../models/Equipment.js';
import Booking from '../models/Booking.js';
import DamageLog from '../models/DamageLog.js';

export async function seedDatabase() {
  const deptCount = await Department.countDocuments();
  if (deptCount === 0) {
    await Department.insertMany([
      {
        name: 'Embedded Systems (IoT)',
        shortLabel: 'Embedded & IoT',
        defaultRoom: '302',
        displayOrder: 1,
        subjects: [
          'IoT Protocols & Sensor Networks (BEC613D)',
          'Microcontrollers & Embedded Systems (BEC405A)',
          'Real-Time Operating Systems & Firmware (BEC702)',
        ],
      },
      {
        name: 'Robotics Lab',
        shortLabel: 'Robotics Lab',
        defaultRoom: '108',
        displayOrder: 2,
        subjects: [
          'Autonomous Mobile Robotics & SLAM (BMR604)',
          'Kinematics & Dynamics of Robots (BMR502)',
          'ROS 2 & Embedded Actuation Systems (BMR701)',
        ],
      },
      {
        name: 'Mechanical Lab',
        shortLabel: 'Mechanical Lab',
        defaultRoom: '416',
        displayOrder: 3,
        subjects: [
          'CAD/CAM & CNC Manufacturing (BME504)',
          'Strength of Materials & Metrology (BME302)',
          'Fluid Mechanics & Hydraulic Machines (BME403)',
        ],
      },
      {
        name: 'Automobile Lab',
        shortLabel: 'Automobile Lab',
        defaultRoom: 'G12',
        displayOrder: 4,
        subjects: [
          'Internal Combustion Engines & Emissions (BAU402)',
          'Automotive Electronics & EV Powertrain (BAU601)',
          'Vehicle Dynamics & OBD-II Diagnostics (BAU503)',
        ],
      },
      {
        name: 'Computer Science Lab',
        shortLabel: 'Computer Science',
        defaultRoom: '310',
        displayOrder: 5,
        subjects: [
          'Deep Learning & Computer Vision (BCS701)',
          'Distributed Systems & Cloud Computing (BCS602)',
          'High-Performance Computing & Compilers (BCS504)',
        ],
      },
      {
        name: 'Electrical Lab',
        shortLabel: 'Electrical Lab',
        defaultRoom: '204',
        displayOrder: 6,
        subjects: [
          'Power Electronics & Drives (BEE501)',
          'Electrical Machines & Switchgear Protection (BEE403)',
          'Digital Signal Processing & Instrumentation (BEE404)',
        ],
      },
      {
        name: 'Civil Lab',
        shortLabel: 'Civil Lab',
        defaultRoom: 'G04',
        displayOrder: 7,
        subjects: [
          'Concrete Technology & Structural Testing (BCV402)',
          'Geotechnical & Surveying Geomatics (BCV503)',
          'Structural Analysis & Earthquake Engineering (BCV601)',
        ],
      },
    ]);
    console.log('Seeded 7 engineering departments into MongoDB.');
  }

  const userCount = await User.countDocuments();
  let studentUser = null;
  let instructorUser = null;

  if (userCount === 0) {
    const passwordHash = await bcrypt.hash('password123', 10);

    studentUser = await User.create({
      fullName: 'Aarav Sharma',
      usnOrFacultyId: '1AT23CS014',
      role: 'Student',
      email: 'student@labpulse.edu',
      passwordHash,
    });

    instructorUser = await User.create({
      fullName: 'Dr. Kavita Rao',
      usnOrFacultyId: 'FAC-CS-01',
      role: 'Instructor',
      email: 'instructor@labpulse.edu',
      passwordHash,
    });

    console.log('Seeded default Student & Instructor accounts.');
  } else {
    studentUser = await User.findOne({ email: 'student@labpulse.edu' });
    instructorUser = await User.findOne({ email: 'instructor@labpulse.edu' });
  }

  // Upgrade legacy v1 seed (missing department/roomNumber) automatically
  const upgradedCount = await Equipment.countDocuments({
    department: { $exists: true },
  });

  let seededEquipment = [];
  if (upgradedCount === 0) {
    await Equipment.deleteMany({});
    await Booking.deleteMany({});
    await DamageLog.deleteMany({});

    seededEquipment = await Equipment.insertMany([
      {
        name: 'IoT & ESP32 Prototyping Kit #01',
        department: 'Embedded Systems (IoT)',
        roomNumber: '302',
        labRoom: 'Embedded Systems (IoT) Lab - Room 302',
        relatedSubject: 'IoT Protocols & Sensor Networks (BEC613D)',
        category: 'Hardware Kit',
        specs: 'ESP32-S3, OLED Display, LoRaWAN Module, DHT22 & Ultrasonic Sensors',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: 'STM32 ARM Cortex-M4 RTOS Bench',
        department: 'Embedded Systems (IoT)',
        roomNumber: '302',
        labRoom: 'Embedded Systems (IoT) Lab - Room 302',
        relatedSubject: 'Microcontrollers & Embedded Systems (BEC405A)',
        category: 'Lab Bench',
        specs: 'STM32F407VG Discovery, CAN Bus Transceiver, ST-Link V2 Debugger',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: 'Raspberry Pi 5 Autonomous Robotics Chassis',
        department: 'Robotics Lab',
        roomNumber: '108',
        labRoom: 'Robotics & Automation Lab - Room 108',
        relatedSubject: 'Autonomous Mobile Robotics & SLAM (BMR604)',
        category: 'Hardware Kit',
        specs: '8GB RAM, 360° RPLiDAR A1M8, Dual Encoder Motor Driver HAT',
        status: 'Damaged',
        damageReport: {
          damagedComponent: 'Motor Driver HAT & Right Wheel Encoder',
          severity: 'Critical',
          notes: 'Overcurrent burnout detected on H-Bridge Channel B during PID tuning.',
          reportedBy: 'Dr. Kavita Rao',
          reportedAt: new Date('2026-12-10T10:30:00Z'),
        },
        createdBy: instructorUser?._id || null,
      },
      {
        name: '6-DOF Industrial Robotic Arm Trainer',
        department: 'Robotics Lab',
        roomNumber: '108',
        labRoom: 'Robotics & Automation Lab - Room 108',
        relatedSubject: 'Kinematics & Dynamics of Robots (BMR502)',
        category: 'Lab Bench',
        specs: 'Dobot Magician Pro, Pneumatic Gripper, ROS 2 Humble Controller',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: '3-Axis CNC Milling & CAM Workstation #02',
        department: 'Mechanical Lab',
        roomNumber: '416',
        labRoom: 'Mechanical Engineering Lab - Room 416',
        relatedSubject: 'CAD/CAM & CNC Manufacturing (BME504)',
        category: 'Lab Bench',
        specs: 'FANUC 0i-TF Controller, 8000 RPM Spindle, Coolant Flood System',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: 'Universal Testing Machine (UTM 400kN)',
        department: 'Mechanical Lab',
        roomNumber: '416',
        labRoom: 'Mechanical Engineering Lab - Room 416',
        relatedSubject: 'Strength of Materials & Metrology (BME302)',
        category: 'Testing Instrument',
        specs: 'Servo-Hydraulic Load Frame, Digital Extensometer, 400kN Capacity',
        status: 'Maintenance',
        damageReport: {
          damagedComponent: 'Hydraulic Pressure Seal & Extensometer Calibration',
          severity: 'Moderate',
          notes: 'Scheduled annual load-cell calibration and hydraulic O-ring replacement.',
          reportedBy: 'Dr. Kavita Rao',
          reportedAt: new Date('2026-12-11T09:00:00Z'),
        },
        createdBy: instructorUser?._id || null,
      },
      {
        name: '4-Stroke MPFI Engine & Dynamometer Rig',
        department: 'Automobile Lab',
        roomNumber: 'G12',
        labRoom: 'Automobile Engineering Lab - Room G12',
        relatedSubject: 'Internal Combustion Engines & Emissions (BAU402)',
        category: 'Lab Bench',
        specs: '1.2L 4-Cylinder MPFI, Eddy Current Dynamometer, 5-Gas Exhaust Analyzer',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: 'EV Battery Management & OBD-II Bench',
        department: 'Automobile Lab',
        roomNumber: 'G12',
        labRoom: 'Automobile Engineering Lab - Room G12',
        relatedSubject: 'Automotive Electronics & EV Powertrain (BAU601)',
        category: 'Testing Instrument',
        specs: '48V LiFePO4 Pack Simulator, CANoe Analyzer, BLDC Motor Controller',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: 'RTX 4080 Deep Learning Workstation #03',
        department: 'Computer Science Lab',
        roomNumber: '310',
        labRoom: 'Computer Science & AI Lab - Room 310',
        relatedSubject: 'Deep Learning & Computer Vision (BCS701)',
        category: 'Lab Bench',
        specs: '64GB DDR5 RAM, RTX 4080 16GB, Ubuntu 24.04, CUDA 12.4 Pre-installed',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: 'Distributed Cloud & Kubernetes Cluster Node',
        department: 'Computer Science Lab',
        roomNumber: '310',
        labRoom: 'Computer Science & AI Lab - Room 310',
        relatedSubject: 'Distributed Systems & Cloud Computing (BCS602)',
        category: 'Lab Bench',
        specs: 'Dual Xeon 32-Core, 128GB ECC RAM, 10GbE SFP+ Switch Fabric',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: 'Digital Storage Oscilloscope (100MHz)',
        department: 'Electrical Lab',
        roomNumber: '204',
        labRoom: 'Electrical Machines & Power Lab - Room 204',
        relatedSubject: 'Power Electronics & Drives (BEE501)',
        category: 'Testing Instrument',
        specs: 'Tektronix TBS1102C, 2-Channel, 1GS/s, Differential High-Voltage Probe',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: '3-Phase Induction Motor & VFD Test Bench',
        department: 'Electrical Lab',
        roomNumber: '204',
        labRoom: 'Electrical Machines & Power Lab - Room 204',
        relatedSubject: 'Electrical Machines & Switchgear Protection (BEE403)',
        category: 'Lab Bench',
        specs: '5HP 415V Squirrel Cage Motor, IGBT VFD Drive, Digital Power Analyzer',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: 'Compression Testing Machine (CTM 2000kN)',
        department: 'Civil Lab',
        roomNumber: 'G04',
        labRoom: 'Civil Structural & Materials Lab - Room G04',
        relatedSubject: 'Concrete Technology & Structural Testing (BCV402)',
        category: 'Testing Instrument',
        specs: 'Digital Load Pacer, 2000kN Frame for M20-M60 Concrete Cube Testing',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
      {
        name: 'Robotic Total Station & Triaxial Shear Kit',
        department: 'Civil Lab',
        roomNumber: 'G04',
        labRoom: 'Civil Structural & Materials Lab - Room G04',
        relatedSubject: 'Geotechnical & Surveying Geomatics (BCV503)',
        category: 'Hardware Kit',
        specs: '1-Second Angular Accuracy Total Station, Prism Set, Pore-Pressure Transducer',
        status: 'Available',
        createdBy: instructorUser?._id || null,
      },
    ]);

    console.log('Seeded 14 engineering lab resources across 7 departments.');
  } else {
    seededEquipment = await Equipment.find().sort({ createdAt: 1 });
  }

  const bookingCount = await Booking.countDocuments();
  if (bookingCount === 0 && studentUser && seededEquipment.length >= 9) {
    await Booking.insertMany([
      {
        equipmentId: seededEquipment[0]._id,
        equipmentName: seededEquipment[0].name,
        department: seededEquipment[0].department,
        roomNumber: seededEquipment[0].roomNumber,
        labRoom: seededEquipment[0].labRoom,
        subjectName: 'IoT Protocols & Sensor Networks (BEC613D)',
        priority: 'High',
        userId: studentUser._id,
        studentName: studentUser.fullName,
        usn: studentUser.usnOrFacultyId,
        date: '2026-12-12',
        timeSlot: '09:00 AM - 11:00 AM',
        purpose: 'LoRaWAN telemetry gateway testing for smart irrigation node',
        status: 'Approved',
        reviewedBy: instructorUser?.fullName || 'Dr. Kavita Rao',
      },
      {
        equipmentId: seededEquipment[8]._id,
        equipmentName: seededEquipment[8].name,
        department: seededEquipment[8].department,
        roomNumber: seededEquipment[8].roomNumber,
        labRoom: seededEquipment[8].labRoom,
        subjectName: 'Deep Learning & Computer Vision (BCS701)',
        priority: 'Urgent',
        userId: studentUser._id,
        studentName: studentUser.fullName,
        usn: studentUser.usnOrFacultyId,
        date: '2026-12-13',
        timeSlot: '02:00 PM - 04:00 PM',
        purpose: 'Final capstone YOLOv8 defect detection training run before jury review',
        status: 'Pending',
        reviewedBy: '',
      },
      {
        equipmentId: seededEquipment[6]._id,
        equipmentName: seededEquipment[6].name,
        department: seededEquipment[6].department,
        roomNumber: seededEquipment[6].roomNumber,
        labRoom: seededEquipment[6].labRoom,
        subjectName: 'Internal Combustion Engines & Emissions (BAU402)',
        priority: 'Normal',
        userId: studentUser._id,
        studentName: studentUser.fullName,
        usn: studentUser.usnOrFacultyId,
        date: '2026-12-14',
        timeSlot: '11:00 AM - 01:00 PM',
        purpose: 'Brake thermal efficiency curve plotting at varying RPM loads',
        status: 'Pending',
        reviewedBy: '',
      },
    ]);
    console.log('Seeded 3 priority lab slot bookings.');
  }

  const damageCount = await DamageLog.countDocuments();
  if (damageCount === 0 && seededEquipment.length >= 6) {
    await DamageLog.insertMany([
      {
        equipmentId: seededEquipment[2]._id,
        equipmentName: seededEquipment[2].name,
        department: seededEquipment[2].department,
        roomNumber: seededEquipment[2].roomNumber,
        damagedComponent: 'Motor Driver HAT & Right Wheel Encoder',
        severity: 'Critical',
        description:
          'Overcurrent burnout detected on H-Bridge Channel B during high-torque PID step response lab.',
        actionStatus: 'Reported',
        reportedBy: 'Dr. Kavita Rao',
        reportedByRole: 'Instructor',
      },
      {
        equipmentId: seededEquipment[5]._id,
        equipmentName: seededEquipment[5].name,
        department: seededEquipment[5].department,
        roomNumber: seededEquipment[5].roomNumber,
        damagedComponent: 'Hydraulic Pressure Seal & Extensometer Calibration',
        severity: 'Moderate',
        description:
          'Minor hydraulic oil weep near lower crosshead; awaiting seal kit replacement and NABL calibration.',
        actionStatus: 'Under Repair',
        reportedBy: 'Dr. Kavita Rao',
        reportedByRole: 'Instructor',
      },
    ]);
    console.log('Seeded 2 hardware damage & maintenance logs.');
  }
}
