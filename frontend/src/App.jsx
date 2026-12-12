import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  authApi,
  bookingApi,
  damageApi,
  departmentsApi,
  equipmentApi,
  getStoredToken,
  setStoredToken,
  usersApi,
} from './services/api';
import Navbar from './components/Navbar';
import AuthPortalModal from './components/AuthPortalModal';
import StatsOverview from './components/StatsOverview';
import InstructorAddPanel from './components/InstructorAddPanel';
import EquipmentCard from './components/EquipmentCard';
import BookingModal from './components/BookingModal';
import DamageReportModal from './components/DamageReportModal';
import BookingsTab from './components/BookingsTab';
import DamageLogsTab from './components/DamageLogsTab';
import DbUsersTab from './components/DbUsersTab';

const CATEGORIES = ['All', 'Lab Bench', 'Hardware Kit', 'Testing Instrument'];
const STATUS_FILTERS = ['All', 'Available', 'Maintenance', 'Damaged'];

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activeTab, setActiveTab] = useState('equipment');

  const [departments, setDepartments] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [damageLogs, setDamageLogs] = useState([]);
  const [dbUsers, setDbUsers] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const [bookingTarget, setBookingTarget] = useState(null);
  const [damageTarget, setDamageTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, key: Date.now() });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadWorkspaceData = useCallback(
    async (loggedInUser) => {
      if (!loggedInUser) return;
      try {
        const [deptData, eqData, bkData, dmgData] = await Promise.all([
          departmentsApi.list(),
          equipmentApi.list(),
          bookingApi.list(),
          damageApi.list(),
        ]);
        setDepartments(deptData);
        setEquipment(eqData);
        setBookings(bkData);
        setDamageLogs(dmgData);

        if (loggedInUser.role === 'Instructor') {
          const usersData = await usersApi.list();
          setDbUsers(usersData);
        } else {
          setDbUsers([]);
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [showToast]
  );

  useEffect(() => {
    const restoreSession = async () => {
      const token = getStoredToken();
      if (!token) {
        setCheckingSession(false);
        return;
      }
      try {
        const { user: me } = await authApi.me();
        setUser(me);
        await loadWorkspaceData(me);
      } catch {
        setStoredToken('');
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    };
    restoreSession();
  }, [loadWorkspaceData]);

  const handleAuthSuccess = async (token, loggedInUser) => {
    setStoredToken(token);
    setUser(loggedInUser);
    setActiveTab('equipment');
    await loadWorkspaceData(loggedInUser);
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      setStoredToken('');
      setUser(null);
      setDepartments([]);
      setEquipment([]);
      setBookings([]);
      setDamageLogs([]);
      setDbUsers([]);
      setSearchQuery('');
      setSelectedDepartment('All');
      setSelectedCategory('All');
      setSelectedStatus('All');
    }
  };

  const handleAddEquipment = async (payload) => {
    const created = await equipmentApi.create(payload);
    setEquipment((prev) => [...prev, created]);
    showToast(`Added "${created.name}" to ${created.department}`);
  };

  const handleInstructorStatusUpdate = async (id, payload) => {
    const updated = await equipmentApi.updateStatus(id, payload);
    setEquipment((prev) => prev.map((e) => (e._id === id ? updated : e)));
    const freshLogs = await damageApi.list();
    setDamageLogs(freshLogs);
    showToast(`Updated "${updated.name}" status to ${updated.status}`);
  };

  const handleQuickRestore = async (id) => {
    try {
      await handleInstructorStatusUpdate(id, { status: 'Available' });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSubmitDamageReport = async (payload) => {
    const { log, equipment: updatedEq } = await damageApi.create(payload);
    setDamageLogs((prev) => [log, ...prev]);
    if (updatedEq) {
      setEquipment((prev) =>
        prev.map((e) => (e._id === updatedEq._id ? updatedEq : e))
      );
    }
    showToast(`Damage report logged for "${log.equipmentName}"`);
  };

  const handleUpdateDamageLogStatus = async (logId, actionStatus) => {
    try {
      const { log, equipment: updatedEq } = await damageApi.updateStatus(
        logId,
        actionStatus
      );
      setDamageLogs((prev) => prev.map((d) => (d._id === logId ? log : d)));
      if (updatedEq) {
        setEquipment((prev) =>
          prev.map((e) => (e._id === updatedEq._id ? updatedEq : e))
        );
      }
      showToast(`Incident marked ${actionStatus}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteEquipment = async (id) => {
    try {
      await equipmentApi.remove(id);
      setEquipment((prev) => prev.filter((e) => e._id !== id));
      showToast('Resource removed');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmBooking = async (payload) => {
    const created = await bookingApi.create(payload);
    setBookings((prev) => [created, ...prev]);
    showToast(
      `${created.priority} priority slot requested for ${created.equipmentName}`
    );
  };

  const handleUpdateBookingStatus = async (id, status) => {
    try {
      const updated = await bookingApi.updateStatus(id, status);
      setBookings((prev) => prev.map((b) => (b._id === id ? updated : b)));
      showToast(`Booking marked ${status}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteBooking = async (id) => {
    try {
      await bookingApi.remove(id);
      setBookings((prev) => prev.filter((b) => b._id !== id));
      showToast('Booking deleted');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await usersApi.remove(id);
      setDbUsers((prev) => prev.filter((u) => u.id !== id));
      showToast('User account removed');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filteredEquipment = useMemo(() => {
    return equipment.filter((item) => {
      const matchesDept =
        selectedDepartment === 'All' || item.department === selectedDepartment;
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesStatus =
        selectedStatus === 'All' || item.status === selectedStatus;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.roomNumber.toLowerCase().includes(q) ||
        item.labRoom.toLowerCase().includes(q) ||
        (item.relatedSubject && item.relatedSubject.toLowerCase().includes(q)) ||
        (item.specs && item.specs.toLowerCase().includes(q));
      return matchesDept && matchesCategory && matchesStatus && matchesSearch;
    });
  }, [
    equipment,
    selectedDepartment,
    selectedCategory,
    selectedStatus,
    searchQuery,
  ]);

  const isInstructor = user?.role === 'Instructor';
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const openDamageCount = damageLogs.filter(
    (d) => d.actionStatus !== 'Resolved'
  ).length;

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#f3f5f8] flex flex-col">
        <Navbar user={null} />
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-xs text-slate-500">
          <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          <span>Loading LabPulse Portal...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col">
      <Navbar
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        equipmentCount={equipment.length}
        bookingsCount={bookings.length}
        pendingCount={pendingCount}
        openDamageCount={openDamageCount}
        usersCount={dbUsers.length}
        onLogout={handleLogout}
      />

      {!user ? (
        <AuthPortalModal onAuthSuccess={handleAuthSuccess} authApi={authApi} />
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
          <StatsOverview
            equipment={equipment}
            bookings={bookings}
            damageLogs={damageLogs}
            departmentsCount={departments.length}
          />

          <div key={activeTab} className="animate-tab-enter">
            {activeTab === 'equipment' && (
              <>
                {isInstructor && (
                  <InstructorAddPanel
                    departments={departments}
                    onAddEquipment={handleAddEquipment}
                  />
                )}

                {/* Department Directory Pills (loaded from MongoDB) */}
                <div className="animate-fade-up bg-white rounded-2xl border border-slate-200/90 p-4 mb-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedDepartment('All')}
                      className={`btn-spring px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        selectedDepartment === 'All'
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      All {departments.length > 0 ? `${departments.length} ` : ''}Labs
                    </button>
                    {departments.map((dept) => (
                      <button
                        key={dept._id || dept.name}
                        type="button"
                        onClick={() => setSelectedDepartment(dept.name)}
                        className={`btn-spring px-3 py-1.5 rounded-lg text-xs font-medium ${
                          selectedDepartment === dept.name
                            ? 'bg-[#1d4ed8] text-white font-semibold shadow-sm'
                            : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {dept.shortLabel}{' '}
                        <span className="opacity-75 font-mono text-[10px]">
                          ({dept.defaultRoom})
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Search + Category + Status Controls */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search equipment, room (302, 108, 416, G12), or subject..."
                      className="w-full lg:w-96 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1d4ed8]"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {CATEGORIES.map((category) => (
                          <button
                            key={category}
                            type="button"
                            onClick={() => setSelectedCategory(category)}
                            className={`btn-spring px-3 py-1.5 rounded-full text-[11px] font-medium ${
                              selectedCategory === category
                                ? 'bg-[#1d4ed8] text-white font-semibold shadow-sm'
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {category}
                          </button>
                        ))}
                      </div>

                      <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-all focus:outline-none focus:border-[#1d4ed8]"
                      >
                        {STATUS_FILTERS.map((st) => (
                          <option key={st} value={st}>
                            Status: {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Equipment Grid */}
                {filteredEquipment.length === 0 ? (
                  <div className="animate-fade-up bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500">
                    No lab resources match the current filters.
                  </div>
                ) : (
                  <div
                    key={`${selectedDepartment}-${selectedCategory}-${selectedStatus}`}
                    className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
                  >
                    {filteredEquipment.map((item, idx) => (
                      <EquipmentCard
                        key={item._id}
                        item={item}
                        index={idx}
                        isInstructor={isInstructor}
                        onBookClick={setBookingTarget}
                        onOpenDamageModal={setDamageTarget}
                        onQuickRestore={handleQuickRestore}
                        onDelete={handleDeleteEquipment}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'bookings' && (
              <BookingsTab
                bookings={bookings}
                isInstructor={isInstructor}
                onUpdateStatus={handleUpdateBookingStatus}
                onDeleteBooking={handleDeleteBooking}
              />
            )}

            {activeTab === 'damage' && (
              <DamageLogsTab
                damageLogs={damageLogs}
                isInstructor={isInstructor}
                onUpdateDamageStatus={handleUpdateDamageLogStatus}
              />
            )}

            {activeTab === 'users' && isInstructor && (
              <DbUsersTab
                users={dbUsers}
                currentUserId={user.id}
                onDeleteUser={handleDeleteUser}
              />
            )}
          </div>
        </main>
      )}

      {bookingTarget && (
        <BookingModal
          equipment={bookingTarget}
          departments={departments}
          user={user}
          onClose={() => setBookingTarget(null)}
          onConfirm={handleConfirmBooking}
        />
      )}

      {damageTarget && (
        <DamageReportModal
          equipment={damageTarget}
          isInstructor={isInstructor}
          onClose={() => setDamageTarget(null)}
          onSubmitReport={handleSubmitDamageReport}
          onInstructorStatusUpdate={handleInstructorStatusUpdate}
        />
      )}

      {toast && (
        <div
          key={toast.key}
          className={`animate-toast-in fixed bottom-5 right-5 z-50 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-xl flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-slate-900 text-white'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full animate-ping ${
              toast.type === 'error' ? 'bg-white' : 'bg-emerald-400'
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
