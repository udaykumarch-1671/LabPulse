import React, { useEffect, useState } from 'react';

export default function InstructorAddPanel({ departments = [], onAddEquipment }) {
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [relatedSubject, setRelatedSubject] = useState('');
  const [category, setCategory] = useState('Lab Bench');
  const [specs, setSpecs] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (departments.length > 0 && !department) {
      const first = departments[0];
      setDepartment(first.name);
      setRoomNumber(first.defaultRoom || '');
      setRelatedSubject((first.subjects && first.subjects[0]) || '');
    }
  }, [departments, department]);

  const handleDepartmentChange = (nextDeptName) => {
    setDepartment(nextDeptName);
    const found = departments.find((d) => d.name === nextDeptName);
    if (found) {
      setRoomNumber(found.defaultRoom || '');
      setRelatedSubject((found.subjects && found.subjects[0]) || '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !department.trim() || !roomNumber.trim() || !relatedSubject.trim()) {
      setError('Equipment Name, Department, Room Number, and Related Subject are required.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onAddEquipment({
        name: name.trim(),
        department,
        roomNumber: roomNumber.trim(),
        labRoom: `${department} - Room ${roomNumber.trim()}`,
        relatedSubject: relatedSubject.trim(),
        category,
        specs: specs.trim(),
      });
      setName('');
      setSpecs('');
      setExpanded(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const activeDept = departments.find((d) => d.name === department);
  const availableSubjects = activeDept?.subjects || [];

  return (
    <section className="animate-fade-up bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all hover:border-blue-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-sm font-bold text-slate-900">
            + Add Lab Equipment or Workstation
          </h2>
          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">
            INSTRUCTOR CONTROL
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="btn-spring text-xs font-semibold text-blue-700 hover:text-blue-800 px-3.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100"
        >
          {expanded ? 'Hide Form' : 'New Lab Resource'}
        </button>
      </div>

      {expanded && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 pt-4 border-t border-slate-100 animate-slide-down"
        >
          {error && (
            <div className="mb-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 animate-slide-down">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Equipment / Bench Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Oscilloscope Station #04"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Department / Lab
              </label>
              <select
                value={department}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
              >
                {departments.map((d) => (
                  <option key={d._id || d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Room Number
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g., 302, 108, 416, G12"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Related Engineering Subject
              </label>
              {availableSubjects.length > 0 ? (
                <select
                  value={relatedSubject}
                  onChange={(e) => setRelatedSubject(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
                >
                  {availableSubjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={relatedSubject}
                  onChange={(e) => setRelatedSubject(e.target.value)}
                  placeholder="Enter subject name & code"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
                />
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Resource Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
              >
                <option value="Lab Bench">Lab Bench</option>
                <option value="Hardware Kit">Hardware Kit</option>
                <option value="Testing Instrument">Testing Instrument</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Technical Specifications
              </label>
              <input
                type="text"
                value={specs}
                onChange={(e) => setSpecs(e.target.value)}
                placeholder="e.g., 100MHz, 2-Channel, 1GS/s"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
              />
            </div>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="btn-shimmer rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 text-white font-semibold text-xs px-5 py-2.5"
            >
              {submitting ? 'Saving Resource...' : 'Add Resource to Lab Directory'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
