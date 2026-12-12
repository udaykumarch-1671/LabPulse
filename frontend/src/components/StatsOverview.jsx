import React, { useEffect, useState } from 'react';

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const duration = 650;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <span>{display}</span>;
}

export default function StatsOverview({
  equipment,
  bookings,
  damageLogs,
  departmentsCount = 0,
}) {
  const totalResources = equipment.length;
  const availableCount = equipment.filter((e) => e.status === 'Available').length;
  const damagedOrMaintCount = equipment.filter(
    (e) => e.status === 'Damaged' || e.status === 'Maintenance'
  ).length;
  const urgentOrHighCount = bookings.filter(
    (b) =>
      (b.priority === 'Urgent' || b.priority === 'High') &&
      b.status !== 'Cancelled' &&
      b.status !== 'Rejected'
  ).length;
  const openDamageCount = damageLogs.filter(
    (d) => d.actionStatus !== 'Resolved'
  ).length;

  const readinessPct =
    totalResources > 0 ? Math.round((availableCount / totalResources) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
      <div
        style={{ animationDelay: '0ms' }}
        className="group animate-fade-up card-interactive bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Lab Resources
          </span>
          <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            {departmentsCount}L
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-slate-900">
            <AnimatedNumber value={totalResources} />
          </span>
          <span className="text-[11px] text-slate-500">
            across {departmentsCount} departments
          </span>
        </div>
      </div>

      <div
        style={{ animationDelay: '80ms' }}
        className="group animate-fade-up card-interactive bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Ready for Booking
          </span>
          <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs font-bold transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            {readinessPct}%
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-emerald-700">
            <AnimatedNumber value={availableCount} />
          </span>
          <span className="text-[11px] text-slate-500">operational systems</span>
        </div>
      </div>

      <div
        style={{ animationDelay: '160ms' }}
        className="group animate-fade-up card-interactive bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Damaged / Maint.
          </span>
          <span className="relative w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center text-xs font-bold transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
            {openDamageCount > 0 && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-lg bg-rose-400 opacity-30" />
            )}
            <span className="relative">!</span>
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-rose-600">
            <AnimatedNumber value={damagedOrMaintCount} />
          </span>
          <span className="text-[11px] text-slate-500">
            {openDamageCount} active incident{openDamageCount === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      <div
        style={{ animationDelay: '240ms' }}
        className="group animate-fade-up card-interactive bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Priority Queue
          </span>
          <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-xs font-bold transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            P1
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-slate-900">
            <AnimatedNumber value={bookings.length} />
          </span>
          <span className="text-[11px] text-amber-700 font-medium">
            {urgentOrHighCount} high/urgent slot{urgentOrHighCount === 1 ? '' : 's'}
          </span>
        </div>
      </div>
    </div>
  );
}
