# LabPulse — Academic Engineering Lab Operations, Priority Booking & Hardware Health Portal

Full-stack MERN web application (**React.js**, **Node.js / Express**, **MongoDB**) built for academic lab resource discovery, priority slot scheduling, and real-time hardware damage/maintenance reporting across 7 engineering laboratories.

## Engineering Laboratories & Room Directory
| Department / Lab | Room Number | Mapped Academic Subjects |
| --- | --- | --- |
| Embedded Systems (IoT) | `302` | IoT Protocols & Sensor Networks (`BEC613D`), Microcontrollers & Embedded Systems (`BEC405A`) |
| Robotics Lab | `108` | Autonomous Mobile Robotics & SLAM (`BMR604`), Kinematics & Dynamics of Robots (`BMR502`) |
| Mechanical Lab | `416` | CAD/CAM & CNC Manufacturing (`BME504`), Strength of Materials & Metrology (`BME302`) |
| Automobile Lab | `G12` | Internal Combustion Engines & Emissions (`BAU402`), Automotive Electronics & EV Powertrain (`BAU601`) |
| Computer Science Lab | `310` | Deep Learning & Computer Vision (`BCS701`), Distributed Systems & Cloud Computing (`BCS602`) |
| Electrical Lab | `204` | Power Electronics & Drives (`BEE501`), Electrical Machines & Switchgear Protection (`BEE403`) |
| Civil Lab | `G04` | Concrete Technology & Structural Testing (`BCV402`), Geotechnical & Surveying Geomatics (`BCV503`) |

## Core Capabilities
- **Priority Slot Booking**: Book available benches/kits with `Normal`, `High`, or `Urgent` priority, department subject selection, and automatic slot-conflict detection.
- **Hardware Damage & Component Tracking**: Lab Instructors can mark damaged components/subsystems (`Critical`, `Moderate`, `Minor`), move hardware to `Maintenance`, block unsafe bookings, and restore hardware to `Available` once repaired. Students can also report discovered faults.
- **Role-Based Access & MongoDB Sessions**: JWT tokens backed by a MongoDB `sessions` collection, with Student and Instructor views plus `DB Users` administration.

## Evaluation Criteria Coverage
1. **Prototype & Project Planning**: Solves lab contention, priority allocation for assessments/capstones, and broken-hardware visibility for students & instructors.
2. **Frontend Design (React.js)**: Modular React components, executive KPI summary strip, 7-lab directory filters, priority booking modal, hardware health & damage log views, and responsive Tailwind CSS UI.
3. **Backend Implementation (Node.js)**: Express REST API with modular routers (`/api/auth`, `/api/equipment`, `/api/bookings`, `/api/damage-logs`, `/api/users`), role middleware, and conflict validation.
4. **Database Integration (MongoDB)**: Mongoose schemas (`User`, `Session`, `Equipment`, `Booking`, `DamageLog`) with full CRUD and automatic initial seeding.
5. **Testing & Functionality**: Automated end-to-end API test suite (`npm test`) verifying auth, input validation, priority booking conflicts, damage logging/resolution, and session revocation.
6. **Deployment**: Production build (`npm run build`), `/api/health` readiness endpoint, and unified static serving option (`SERVE_STATIC=true` in `backend/src/server.js`).

## Demo Accounts
- **Student**: `student@labpulse.edu` / `password123` (`Aarav Sharma`, `1AT23CS014`)
- **Instructor**: `instructor@labpulse.edu` / `password123` (`Dr. Kavita Rao`, `FAC-CS-01`)

## Commands
```bash
# Run automated backend & MongoDB tests
npm test

# Build frontend for production
npm run build

# Run development servers
npm run dev:backend
npm run dev:frontend
```
