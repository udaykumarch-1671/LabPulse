import React, { useState } from 'react';

export default function DamageReportModal({
  equipment,
  isInstructor,
  onClose,
  onSubmitReport,
  onInstructorStatusUpdate,
}) {
  const [targetStatus, setTargetStatus] = useState(
    equipment?.status === 'Available' ? 'Damaged' : equipment?.status || 'Damaged'
  );
  const [damagedComponent, setDamagedComponent] = useState(
    equipment?.damageReport?.damagedComponent || ''
  );
  const [severity, setSeverity] = useState(
    equipment?.damageReport?.severity && equipment.damageReport.severity !== 'None'
      ? equipment.damageReport.severity
      : 'Moderate'
  );
  const [description, setDescription] = useState(
    equipment?.damageReport?.notes || ''
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!equipment) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (targetStatus !== 'Available' && (!damagedComponent.trim() || !description.trim())) {
      setError('Please specify the damaged component/subsystem and incident notes.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      if (isInstructor) {
        await onInstructorStatusUpdate(equipment._id, {
          status: targetStatus,
          damagedComponent: damagedComponent.trim(),
          severity,
          notes: description.trim(),
        });
      } else {
        await onSubmitReport({
          equipmentId: equipment._id,
          damagedComponent: damagedComponent.trim(),
          severity,
          description: description.trim(),
          equipmentStatus: severity === 'Critical' ? 'Damaged' : 'Maintenance',
        });
      }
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
      <div className="w-full max-w-[490px] bg-white rounded-2xl shadow-2xl p-6 animate-modal-pop">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-bold uppercase tracking-wide mb-1">
              {isInstructor ? 'Instructor Hardware Control' : 'Report Hardware Fault'}
            </span>
            <h2 className="text-base font-bold text-slate-900">
              {equipment.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {equipment.department} · Room {equipment.roomNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn-spring text-slate-400 hover:text-slate-700 hover:rotate-90 text-xl leading-none p-1 transition-transform duration-200"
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
          {isInstructor && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Resource Operational Status
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Damaged', 'Maintenance', 'Available'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setTargetStatus(st)}
                    className={`btn-spring py-2 px-2.5 rounded-lg border text-xs font-semibold ${
                      targetStatus === st
                        ? st === 'Damaged'
                          ? 'bg-rose-600 border-rose-600 text-white scale-[1.03] shadow-sm'
                          : st === 'Maintenance'
                            ? 'bg-amber-500 border-amber-500 text-white scale-[1.03] shadow-sm'
                            : 'bg-emerald-600 border-emerald-600 text-white scale-[1.03] shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}

          {targetStatus !== 'Available' && (
            <div className="space-y-3.5 animate-tab-enter">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Damaged Component / System Part
                </label>
                <input
                  type="text"
                  required
                  value={damagedComponent}
                  onChange={(e) => setDamagedComponent(e.target.value)}
                  placeholder="e.g., Power Supply Unit, LiDAR Sensor, Channel-2 Probe"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Severity Level
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
                >
                  <option value="Minor">Minor (Usable with workaround)</option>
                  <option value="Moderate">Moderate (Needs maintenance / calibration)</option>
                  <option value="Critical">Critical (Unsafe / Hardware damaged)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Incident &amp; Repair Notes
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what got damaged, error codes, or spare part needed..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
                />
              </div>
            </div>
          )}

          {targetStatus === 'Available' && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 animate-tab-enter">
              Setting status to <strong>Available</strong> will clear active damage alerts and resolve open incidents for this resource.
            </div>
          )}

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
              className={`btn-shimmer rounded-lg text-white text-xs font-semibold px-4 py-2 ${
                targetStatus === 'Available'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {submitting
                ? 'Saving...'
                : isInstructor
                  ? 'Save Hardware Status'
                  : 'Submit Damage Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
