import React, { useState } from 'react';

const TIME_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
];

const PRIORITIES = [
  {
    value: 'Normal',
    label: 'Normal',
    desc: 'Regular lab experiment',
    activeCls: 'border-slate-900 bg-slate-900 text-white scale-[1.03] shadow-md',
  },
  {
    value: 'High',
    label: 'High Priority',
    desc: 'Lab exam / assessment',
    activeCls: 'border-amber-600 bg-amber-500 text-white scale-[1.03] shadow-md',
  },
  {
    value: 'Urgent',
    label: 'Urgent',
    desc: 'Capstone / project deadline',
    activeCls: 'border-rose-600 bg-rose-600 text-white scale-[1.03] shadow-md',
  },
];

export default function BookingModal({
  equipment,
  departments = [],
  user,
  onClose,
  onConfirm,
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const matchedDept = departments.find((d) => d.name === equipment?.department);
  const deptSubjects = matchedDept?.subjects || [];
  const initialSubject =
    equipment?.relatedSubject || deptSubjects[0] || '';

  const [studentName, setStudentName] = useState(user?.fullName || '');
  const [usn, setUsn] = useState(user?.usnOrFacultyId || '');
  const [subjectName, setSubjectName] = useState(initialSubject);
  const [priority, setPriority] = useState('Normal');
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [purpose, setPurpose] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!equipment) return null;

  const subjectOptions = Array.from(
    new Set([equipment.relatedSubject, ...deptSubjects].filter(Boolean))
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !studentName.trim() ||
      !usn.trim() ||
      !subjectName.trim() ||
      !date ||
      !purpose.trim()
    ) {
      setError('Please complete all required fields.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onConfirm({
        equipmentId: equipment._id,
        studentName: studentName.trim(),
        usn: usn.trim(),
        subjectName: subjectName.trim(),
        priority,
        date,
        timeSlot,
        purpose: purpose.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[3px] flex items-center justify-center p-4 animate-backdrop-fade"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-[520px] bg-white rounded-2xl shadow-2xl p-6 max-h-[92vh] overflow-y-auto animate-modal-pop">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold">
                Room {equipment.roomNumber}
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold">
                {equipment.department}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900 leading-snug">
              Book Priority Slot: {equipment.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{equipment.labRoom}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn-spring text-slate-400 hover:text-slate-700 hover:rotate-90 text-xl leading-none p-1 rounded-md transition-transform duration-200"
          >
            &times;
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 animate-slide-down">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Student Name
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                USN / Roll Number
              </label>
              <input
                type="text"
                required
                value={usn}
                onChange={(e) => setUsn(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Department Subject / Course
            </label>
            <select
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
            >
              {subjectOptions.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Slot Priority Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((p) => {
                const selected = priority === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPriority(p.value)}
                    className={`rounded-xl border p-2.5 text-left transition-all duration-200 ${
                      selected
                        ? p.activeCls
                        : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-700 hover:scale-[1.01]'
                    }`}
                  >
                    <div className="text-xs font-bold">{p.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        selected ? 'text-white/85' : 'text-slate-500'
                      }`}
                    >
                      {p.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Time Slot
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Experiment / Project Purpose
            </label>
            <textarea
              rows={3}
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Describe the experiment, test setup, or capstone milestone..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="btn-spring rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-4 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-shimmer rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 text-white text-xs font-semibold px-4 py-2"
            >
              {submitting ? 'Submitting...' : 'Confirm Priority Slot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
