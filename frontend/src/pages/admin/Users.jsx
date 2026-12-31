import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Search,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  CheckCircle2,
  XCircle,
  Building2,
  Mail,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomSelect from '../../components/common/CustomSelect';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { adminService } from '../../services/adminService';

export default function UsersPage() {
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'recruiters'
  const [users, setUsers] = useState([]);
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmDialog, setConfirmDialog] = useState(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getUsers({
        search: searchTerm,
        role: roleFilter,
        status: statusFilter,
      });
      setUsers(res.users || []);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, roleFilter, statusFilter]);

  const loadRecruiters = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getRecruiters({
        search: searchTerm,
      });
      setRecruiters(res.recruiters || []);
    } catch {
      toast.error('Failed to load recruiters');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        if (activeTab === 'users') {
          const res = await adminService.getUsers({
            search: searchTerm,
            role: roleFilter,
            status: statusFilter,
          });
          if (active) setUsers(res.users || []);
        } else {
          const res = await adminService.getRecruiters({
            search: searchTerm,
          });
          if (active) setRecruiters(res.recruiters || []);
        }
      } catch {
        if (active) toast.error(activeTab === 'users' ? 'Failed to load users' : 'Failed to load recruiters');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [activeTab, roleFilter, statusFilter, searchTerm]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (activeTab === 'users') loadUsers();
    else loadRecruiters();
  };

  const handleToggleUserStatus = async (user) => {
    const newStatus = !user.is_active;
    try {
      await adminService.updateUser(user.id, { is_active: newStatus });
      toast.success(`User account ${newStatus ? 'activated' : 'suspended'}`);
      setUsers(users.map((u) => (u.id === user.id ? { ...u, is_active: newStatus } : u)));
    } catch {
      toast.error('Failed to update user status');
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await adminService.updateUser(userId, { role: newRole });
      toast.success(`User role changed to ${newRole}`);
      setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    } catch {
      toast.error('Failed to change user role');
    }
  };

  const handleDeleteUser = (userId) => {
    setConfirmDialog({
      title: 'Delete User Account',
      message: 'Are you sure you want to delete this user? All associated profiles, applications, and roadmaps will be permanently removed.',
      confirmLabel: 'Delete User',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await adminService.deleteUser(userId);
          toast.success('User account deleted');
          setUsers(users.filter((u) => u.id !== userId));
        } catch {
          toast.error('Failed to delete user');
        }
      },
    });
  };

  const handleVerifyRecruiter = async (recruiterId, currentStatus) => {
    const newStatus = !currentStatus;
    try {
      await adminService.verifyRecruiter(recruiterId, { is_verified: newStatus });
      toast.success(`Recruiter ${newStatus ? 'verified' : 'marked unverified'}`);
      setRecruiters(
        recruiters.map((r) =>
          r.id === recruiterId ? { ...r, is_verified: newStatus, verification_status: newStatus ? 'verified' : 'pending' } : r
        )
      );
    } catch {
      toast.error('Failed to update recruiter verification');
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-rose-400" />
            Users & Recruiters Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Supervise user accounts, manage security statuses, and verify corporate recruiters.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-slate-850 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'users'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('recruiters')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'recruiters'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Recruiters ({recruiters.length})
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-850 p-4 rounded-2xl border border-slate-800">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={activeTab === 'users' ? 'Search by email, name, or role...' : 'Search recruiter by email, company, or designation...'}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-rose-500 transition-colors"
          />
        </form>

        {activeTab === 'users' && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[130px]">
              <CustomSelect
                value={roleFilter}
                size="xs"
                ariaLabel="Filter by role"
                onChange={(val) => setRoleFilter(val)}
                options={[
                  { value: 'all', label: 'All Roles' },
                  { value: 'STUDENT', label: 'Students' },
                  { value: 'RECRUITER', label: 'Recruiters' },
                  { value: 'ADMIN', label: 'Admins' },
                ]}
              />
            </div>

            <div className="min-w-[135px]">
              <CustomSelect
                value={statusFilter}
                size="xs"
                ariaLabel="Filter by status"
                onChange={(val) => setStatusFilter(val)}
                options={[
                  { value: 'all', label: 'All Statuses' },
                  { value: 'active', label: 'Active' },
                  { value: 'suspended', label: 'Suspended' },
                ]}
              />
            </div>
          </div>
        )}
      </div>

      {/* Main Table Content */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : activeTab === 'users' ? (
        /* USERS DIRECTORY TABLE */
        <div className="bg-slate-850 rounded-2xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Account Status</th>
                  <th className="p-4">Joined Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300 font-medium">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-white">{u.full_name || 'User'}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-500" />
                        {u.email}
                      </div>
                      {u.details && (
                        <div className="text-[10px] text-slate-500 mt-0.5">{u.details}</div>
                      )}
                    </td>

                    <td className="p-4">
                      <div className="min-w-[120px]">
                        <CustomSelect
                          value={u.role}
                          size="xs"
                          ariaLabel="User Role"
                          onChange={(val) => handleChangeRole(u.id, val)}
                          options={[
                            { value: 'STUDENT', label: 'STUDENT' },
                            { value: 'RECRUITER', label: 'RECRUITER' },
                            { value: 'ADMIN', label: 'ADMIN' },
                          ]}
                        />
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          u.is_active
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {u.is_active ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> Active
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" /> Suspended
                          </>
                        )}
                      </span>
                    </td>

                    <td className="p-4 text-slate-400">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                            u.is_active
                              ? 'text-amber-400 hover:bg-amber-500/10 border-amber-500/30'
                              : 'text-emerald-400 hover:bg-emerald-500/10 border-emerald-500/30'
                          }`}
                        >
                          {u.is_active ? 'Suspend' : 'Activate'}
                        </button>

                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete user"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* RECRUITERS DIRECTORY TABLE */
        <div className="bg-slate-850 rounded-2xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Recruiter</th>
                  <th className="p-4">Company Affiliation</th>
                  <th className="p-4">Verification</th>
                  <th className="p-4">Active Jobs</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300 font-medium">
                {recruiters.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-white">{r.designation || 'Recruiter'}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-500" />
                        {r.email}
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                        {r.company_name}
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          r.is_verified
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}
                      >
                        {r.is_verified ? (
                          <>
                            <ShieldCheck className="w-3 h-3" /> Verified
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="w-3 h-3" /> Pending Review
                          </>
                        )}
                      </span>
                    </td>

                    <td className="p-4 text-slate-300 font-bold">
                      {r.jobs_count || 0} Requisitions
                    </td>

                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleVerifyRecruiter(r.id, r.is_verified)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          r.is_verified
                            ? 'text-slate-400 hover:text-white border-slate-700 bg-slate-900'
                            : 'text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30'
                        }`}
                      >
                        {r.is_verified ? 'Revoke Verification' : 'Approve & Verify'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDialog)}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        confirmLabel={confirmDialog?.confirmLabel}
        onConfirm={confirmDialog?.onConfirm}
        onCancel={() => setConfirmDialog(null)}
      />
    </div>
  );
}
