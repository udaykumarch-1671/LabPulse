import React, { useState } from 'react';

const SEVERITY_BADGE = {
  Critical: 'bg-rose-600 text-white',
  Moderate: 'bg-amber-500 text-white',
  Minor: 'bg-slate-200 text-slate-700',
};

const ACTION_BADGE = {
  Reported: 'bg-rose-50 text-rose-700 border border-rose-200',
  'Under Repair': 'bg-amber-50 text-amber-800 border border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

export default function DamageLogsTab({
  damageLogs,
  isInstructor,
  onUpdateDamageStatus,
}) {
  const [filter, setFilter] = useState('All');

  const filtered =
    filter === 'All'
      ? damageLogs
      : damageLogs.filter((d) => d.actionStatus === filter);

  return (
    <div className="space-y-4">
      <div className="animate-fade-up bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Hardware Health &amp; Component Damage Log
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isInstructor
              ? 'Monitor damaged components across labs, move units into repair, or mark resolved to restore booking availability.'
              : 'Live operational health and instructor repair tracking for damaged lab systems.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Reported', 'Under Repair', 'Resolved'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`btn-spring px-3 py-1.5 rounded-full text-xs font-semibold ${
                filter === tab
                  ? 'bg-[#1d4ed8] text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="animate-fade-up bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500">
          No hardware damage or maintenance logs in this state.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filtered.map((log, index) => (
            <div
              key={log._id}
              style={{ animationDelay: `${Math.min(index, 10) * 60}ms` }}
              className="animate-fade-up card-interactive bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold">
                    Room {log.roomNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold">
                    {log.department}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      SEVERITY_BADGE[log.severity] || SEVERITY_BADGE.Moderate
                    }`}
                  >
                    {log.severity === 'Critical' &&
                      log.actionStatus !== 'Resolved' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                      )}
                    {log.severity}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      ACTION_BADGE[log.actionStatus] || ACTION_BADGE.Reported
                    }`}
                  >
                    {log.actionStatus}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {log.equipmentName}
                  </h3>
                  <p className="text-xs font-semibold text-rose-700 mt-0.5">
                    Damaged Component: {log.damagedComponent}
                  </p>
                </div>

                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                  {log.description}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                  <span>
                    Reported by <strong>{log.reportedBy}</strong> ({log.reportedByRole})
                  </span>
                  {log.resolvedBy && (
                    <span className="text-emerald-700 font-medium">
                      Resolved by {log.resolvedBy}
                    </span>
                  )}
                </div>
              </div>

              {isInstructor && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {log.actionStatus !== 'Under Repair' &&
                    log.actionStatus !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDamageStatus(log._id, 'Under Repair')
                        }
                        className="btn-spring rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold px-3.5 py-2"
                      >
                        Mark Under Repair
                      </button>
                    )}
                  {log.actionStatus !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => onUpdateDamageStatus(log._id, 'Resolved')}
                      className="btn-shimmer rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2"
                    >
                      Mark Repaired &amp; Restore
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
