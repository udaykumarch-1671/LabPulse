import React, { useState } from 'react';

export default function AuthPortalModal({ onAuthSuccess, authApi }) {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [usnOrFacultyId, setUsnOrFacultyId] = useState('');
  const [role, setRole] = useState('Student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTabSwitch = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let res;
      if (mode === 'login') {
        res = await authApi.login({ email, password });
      } else {
        res = await authApi.register({
          fullName,
          usnOrFacultyId,
          role,
          email,
          password,
        });
      }
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoRole) => {
    setError('');
    setLoading(true);
    try {
      const res = await authApi.demoLogin(demoRole);
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4.2rem)] overflow-hidden bg-gradient-to-br from-[#091124] via-[#172a52] to-[#0f172a] animate-aurora flex items-center justify-center p-4 sm:p-8">
      {/* Floating Glowing Ambient Orbs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-blue-600/25 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 w-96 h-96 rounded-full bg-indigo-500/25 blur-3xl animate-float-reverse" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-cyan-400/10 blur-3xl animate-float-slow" />

      <div className="relative z-10 w-full max-w-[440px] bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_25px_75px_rgba(2,6,23,0.55)] border border-white/40 p-6 sm:p-8 animate-modal-pop">
        <div className="flex flex-col items-center text-center">
          <img
            src="/labpulse-logo.jpg"
            alt="LabPulse"
            className="h-24 w-auto object-contain transition-transform duration-300 hover:scale-105"
          />
          <p className="text-xs text-slate-500 mt-1">
            Sign in with your academic credentials
          </p>
        </div>

        {/* Segmented Mode Tabs */}
        <div className="mt-6 bg-slate-100 p-1 rounded-lg grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => handleTabSwitch('login')}
            className={`btn-spring py-2 text-xs font-semibold rounded-md ${
              mode === 'login'
                ? 'bg-white text-[#1d4ed8] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('register')}
            className={`btn-spring py-2 text-xs font-semibold rounded-md ${
              mode === 'register'
                ? 'bg-white text-[#1d4ed8] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-medium animate-slide-down">
            {error}
          </div>
        )}

        <form
          key={mode}
          onSubmit={handleSubmit}
          className="mt-4 space-y-3.5 animate-tab-enter"
        >
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Ananya Hegde"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-[#1d4ed8]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    USN / Faculty ID
                  </label>
                  <input
                    type="text"
                    required
                    value={usnOrFacultyId}
                    onChange={(e) => setUsnOrFacultyId(e.target.value)}
                    placeholder="e.g., 1AT23CS055"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-[#1d4ed8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-[#1d4ed8]"
                  >
                    <option value="Student">Student</option>
                    <option value="Instructor">Instructor</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@labpulse.edu"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-[#1d4ed8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-[#1d4ed8]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-shimmer w-full rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 text-white font-semibold text-xs py-2.5 shadow-sm"
          >
            {loading
              ? 'Signing in...'
              : mode === 'login'
                ? 'Login to LabPulse'
                : 'Create Account'}
          </button>
        </form>

        {/* Quick Access */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase mb-2.5">
            QUICK ACCESS:
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('Student')}
              className="btn-spring py-2 px-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 text-slate-700 text-xs font-semibold"
            >
              Student Portal
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('Instructor')}
              className="btn-spring py-2 px-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 text-slate-700 text-xs font-semibold"
            >
              Instructor Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
