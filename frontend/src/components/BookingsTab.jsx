import React, { useState } from 'react';

const STATUS_BADGES = {
  Pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border border-rose-200',
  Cancelled: 'bg-slate-100 text-slate-600 border border-slate-200',
};

const PRIORITY_BADGES = {
  Urgent: 'bg-rose-600 text-white',
  High: 'bg-amber-500 text-white',
  Normal: 'bg-slate-200 text-slate-700',
};

export default function BookingsTab({
  bookings,
  isInstructor,
  onUpdateStatus,
  onDeleteBooking,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const filtered = bookings.filter((b) => {
    const matchStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchPriority =
      priorityFilter === 'All' || b.priority === priorityFilter;
    return matchStatus && matchPriority;
  });

  return (
    <div className="space-y-4">
      <div className="animate-fade-up bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {isInstructor
              ? 'Priority Lab Slot Requests'
              : 'My Priority Lab Slot Bookings'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isInstructor
              ? 'High and Urgent requests are prioritized at the top for fast review.'
              : 'Track your scheduled lab slots, priority tags, and approval status.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Urgent', 'High', 'Normal'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`btn-spring px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                  priorityFilter === p
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p === 'All' ? 'All Priorities' : p}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'].map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`btn-spring px-3 py-1 rounded-full text-[11px] font-semibold ${
                    statusFilter === tab
                      ? 'bg-[#1d4ed8] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="animate-fade-up bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500">
          No slot bookings match the selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filtered.map((booking, index) => (
            <div
              key={booking._id}
              style={{ animationDelay: `${Math.min(index, 10) * 60}ms` }}
              className="animate-fade-up card-interactive bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {booking.roomNumber && (
                    <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold">
                      Room {booking.roomNumber}
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      PRIORITY_BADGES[booking.priority] || PRIORITY_BADGES.Normal
                    }`}
                  >
                    {booking.priority === 'Urgent' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    )}
                    {booking.priority || 'Normal'} Priority
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      STATUS_BADGES[booking.status] || STATUS_BADGES.Pending
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {booking.equipmentName}
                  </h3>
                  <p className="text-xs text-slate-500">{booking.labRoom}</p>
                </div>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-800 font-medium">
                  <span className="font-bold text-indigo-600">Subject:</span>
                  <span>{booking.subjectName}</span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-700 pt-0.5">
                  <span>
                    <strong className="font-semibold">Student:</strong>{' '}
                    {booking.studentName} ({booking.usn})
                  </span>
                  <span>
                    <strong className="font-semibold">Date:</strong> {booking.date}
                  </span>
                  <span>
                    <strong className="font-semibold">Slot:</strong>{' '}
                    {booking.timeSlot}
                  </span>
                </div>

                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                  <span className="font-semibold text-slate-700">Purpose:</span>{' '}
                  {booking.purpose}
                </p>

                {booking.reviewedBy && (
                  <p className="text-[11px] text-slate-400">
                    Reviewed by {booking.reviewedBy}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {isInstructor ? (
                  <>
                    {booking.status !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(booking._id, 'Approved')}
                        className="btn-spring rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 shadow-sm"
                      >
                        Approve
                      </button>
                    )}
                    {booking.status !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(booking._id, 'Rejected')}
                        className="btn-spring rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold px-3.5 py-2"
                      >
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteBooking(booking._id)}
                      className="btn-spring rounded-lg border border-rose-200 bg-rose-50/40 hover:bg-rose-100 text-rose-600 text-xs font-semibold px-3.5 py-2"
                    >
                      Delete
                    </button>
                  </>
                ) : (
                  (booking.status === 'Pending' ||
                    booking.status === 'Approved') && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(booking._id, 'Cancelled')}
                      className="btn-spring rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2"
                    >
                      Cancel Booking
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
