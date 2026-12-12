import React from 'react';

export default function DbUsersTab({ users, currentUserId, onDeleteUser }) {
  return (
    <div className="space-y-4">
      <div className="animate-fade-up bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <h2 className="text-base font-bold text-slate-900">
          Registered Accounts &amp; Access Directory
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage registered students, faculty instructors, and active portal access.
        </p>
      </div>

      <div className="animate-fade-up bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">USN / Faculty ID</th>
                <th className="py-3 px-4">Email Address</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Portal Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u, idx) => {
                const isSelf = u.id === currentUserId;
                return (
                  <tr
                    key={u.id}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className="animate-fade-up hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {u.fullName}
                      {isSelf && (
                        <span className="ml-2 text-[10px] text-slate-400 font-normal">
                          (You)
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {u.usnOrFacultyId}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          u.role === 'Instructor'
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {u.hasActiveSession ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                          </span>
                          Active
                        </span>
                      ) : (
                        <span className="text-slate-400">Offline</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => onDeleteUser(u.id)}
                        className="btn-spring rounded-lg border border-rose-200 bg-rose-50/40 hover:bg-rose-100 disabled:opacity-40 disabled:cursor-not-allowed text-rose-600 text-[11px] font-semibold px-3 py-1.5"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
