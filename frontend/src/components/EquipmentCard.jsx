import React from 'react';

const STATUS_STYLE = {
  Available: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
  Maintenance: 'bg-amber-50 text-amber-800 border border-amber-200/80',
  Damaged: 'bg-rose-50 text-rose-700 border border-rose-200/80',
};

export default function EquipmentCard({
  item,
  index = 0,
  isInstructor,
  onBookClick,
  onOpenDamageModal,
  onQuickRestore,
  onDelete,
}) {
  const isAvailable = item.status === 'Available';
  const hasDamageInfo =
    !isAvailable &&
    item.damageReport &&
    (item.damageReport.damagedComponent || item.damageReport.notes);

  return (
    <div
      style={{ animationDelay: `${Math.min(index, 12) * 55}ms` }}
      className="group animate-fade-up card-interactive bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between"
    >
      <div>
        {/* Top Metadata Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-900 text-white transition-transform duration-300 group-hover:scale-105">
              Room {item.roomNumber}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
              {item.department}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600">
              {item.category}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
              STATUS_STYLE[item.status] || STATUS_STYLE.Available
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isAvailable
                    ? 'bg-emerald-400'
                    : item.status === 'Damaged'
                      ? 'bg-rose-500'
                      : 'bg-amber-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  isAvailable
                    ? 'bg-emerald-500'
                    : item.status === 'Damaged'
                      ? 'bg-rose-600'
                      : 'bg-amber-500'
                }`}
              />
            </span>
            {item.status}
          </span>
        </div>

        {/* Name & Location */}
        <h3 className="mt-3 text-[15px] font-bold text-slate-900 leading-snug transition-colors duration-200 group-hover:text-blue-700">
          {item.name}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">{item.labRoom}</p>

        {/* Related Academic Subject */}
        <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-800 font-medium transition-colors duration-200 group-hover:bg-indigo-50">
          <span className="font-bold text-indigo-600">Subject:</span>
          <span>{item.relatedSubject}</span>
        </div>

        {/* Technical Specs */}
        <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2 text-[11px] font-mono text-slate-600 leading-relaxed">
          {item.specs || 'Standard departmental configuration'}
        </div>

        {/* Hardware Damage / Maintenance Alert */}
        {hasDamageInfo && (
          <div
            className={`mt-3 rounded-xl px-3 py-2.5 text-xs border transition-all ${
              item.status === 'Damaged'
                ? 'bg-rose-50/85 border-rose-200 text-rose-900'
                : 'bg-amber-50/85 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[11px]">
                {item.status === 'Damaged' ? 'Damaged Component:' : 'Maintenance Note:'}{' '}
                {item.damageReport.damagedComponent}
              </span>
              {item.damageReport.severity && item.damageReport.severity !== 'None' && (
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/80 border border-current/20 animate-pulse">
                  {item.damageReport.severity}
                </span>
              )}
            </div>
            {item.damageReport.notes && (
              <p className="mt-1 text-[11px] opacity-90">{item.damageReport.notes}</p>
            )}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        {isInstructor ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenDamageModal(item)}
              className="btn-spring flex-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-800 font-semibold text-xs py-2 px-3"
            >
              {isAvailable ? 'Report Damage / Maint.' : 'Update Repair Log'}
            </button>

            {!isAvailable && (
              <button
                type="button"
                onClick={() => onQuickRestore(item._id)}
                className="btn-spring rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-2 shadow-sm"
              >
                Mark Available
              </button>
            )}

            <button
              type="button"
              onClick={() => onDelete(item._id)}
              className="btn-spring rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-600 font-semibold text-xs px-3 py-2"
            >
              Delete
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {isAvailable ? (
              <button
                type="button"
                onClick={() => onBookClick(item)}
                className="btn-shimmer flex-1 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-semibold text-xs py-2.5 shadow-sm"
              >
                Book Priority Slot
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="flex-1 rounded-lg bg-slate-100 text-slate-400 font-semibold text-xs py-2.5 cursor-not-allowed"
              >
                Unavailable ({item.status})
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenDamageModal(item)}
              title="Report damaged component or system fault"
              className="btn-spring rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-600 font-semibold text-xs px-3 py-2.5"
            >
              Report Fault
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
