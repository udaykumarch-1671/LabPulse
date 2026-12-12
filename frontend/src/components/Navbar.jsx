import React from 'react';

export default function Navbar({
  user,
  activeTab,
  onTabChange,
  equipmentCount,
  bookingsCount,
  pendingCount,
  openDamageCount,
  usersCount,
  onLogout,
}) {
  const isInstructor = user?.role === 'Instructor';

  return (
    <header className="sticky top-0 z-30">
      {/* Animated Top Gradient Accent Strip */}
      <div className="h-[3px] w-full bg-gradient-to-r from-blue-500 via-cyan-400 via-indigo-500 to-emerald-400 animate-gradient-bar" />

      {/* Top Enterprise Brand Bar */}
      <div className="bg-gradient-to-r from-[#0b1324] via-[#111e38] to-[#132547] text-white border-b border-slate-800/80 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 group">
            <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center ring-1 ring-white/30 animate-glow-pulse transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 overflow-hidden shrink-0">
              <img
                src="/labpulse-icon.png"
                alt="LabPulse Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-base tracking-tight text-white">
                  Lab<span className="text-teal-300">Pulse</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-white/10 text-slate-100 border border-white/15">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  Academic Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-300/80 leading-tight mt-0.5">
                Engineering Lab Scheduling &amp; Equipment Operations
              </p>
            </div>
          </div>

          {user && (
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-200 animate-tab-enter">
              <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 font-medium backdrop-blur-sm">
                {isInstructor ? 'Instructor Workspace' : 'Student Workspace'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Sub-navigation White Toolbar */}
      {user && (
        <div className="bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[54px] py-2 flex flex-wrap items-center justify-between gap-3">
            <nav className="flex flex-wrap items-center gap-1.5" aria-label="Main Tabs">
              <button
                type="button"
                onClick={() => onTabChange('equipment')}
                className={`btn-spring inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs ${
                  activeTab === 'equipment'
                    ? 'bg-slate-900 text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                }`}
              >
                <span>Equipment &amp; Labs</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                    activeTab === 'equipment'
                      ? 'bg-white/15 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {equipmentCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onTabChange('bookings')}
                className={`btn-spring inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs ${
                  activeTab === 'bookings'
                    ? 'bg-slate-900 text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                }`}
              >
                <span>Priority Bookings</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                    activeTab === 'bookings'
                      ? 'bg-white/15 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {bookingsCount}
                </span>
                {pendingCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    {pendingCount} pending
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onTabChange('damage')}
                className={`btn-spring inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs ${
                  activeTab === 'damage'
                    ? 'bg-slate-900 text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                }`}
              >
                <span>Hardware Health &amp; Damage</span>
                {openDamageCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    {openDamageCount} active
                  </span>
                )}
              </button>

              {isInstructor && (
                <button
                  type="button"
                  onClick={() => onTabChange('users')}
                  className={`btn-spring inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs ${
                    activeTab === 'users'
                      ? 'bg-slate-900 text-white font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <span>Users &amp; Access</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                      activeTab === 'users'
                        ? 'bg-white/15 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {usersCount}
                  </span>
                </button>
              )}
            </nav>

            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 transition-all hover:border-blue-300">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {user.fullName
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-slate-800">
                    {user.fullName}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {user.usnOrFacultyId}
                  </div>
                </div>
                <span
                  className={`ml-1 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                    isInstructor
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {user.role.toUpperCase()}
                </span>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="btn-spring px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-700 text-xs font-semibold"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
