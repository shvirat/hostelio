import { useState, useEffect } from 'react';
import {
  UserCheck,
  PlusCircle,
  Search,
  Building2,
  Phone,
  Mail,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Shield,
  Key,
  Copy,
  Check,
  Power,
  RefreshCw,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import {
  getAdminWardens,
  createAdminWarden,
  updateAdminWarden,
  reassignWardenHostel,
  deactivateAdminWarden,
  activateAdminWarden,
  deleteAdminWarden,
  getHostels,
} from '../../services/api.js';

const AdminWardens = () => {
  const [wardens, setWardens] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarden, setEditingWarden] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    assignedHostel: '',
    status: 'Active',
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);

  // Success Credential Sharing Card Modal
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [isCopied, setIsCopied] = useState(false);

  // Reassignment Modal State
  const [reassignModalWarden, setReassignModalWarden] = useState(null);
  const [newAssignedHostelId, setNewAssignedHostelId] = useState('');
  const [reassignLoading, setReassignLoading] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [wardensRes, hostelsRes] = await Promise.all([
        getAdminWardens(),
        getHostels(),
      ]);

      if (wardensRes.data?.success) {
        setWardens(wardensRes.data.data?.wardens || []);
      }
      if (hostelsRes.data?.success) {
        setHostels(hostelsRes.data.data?.hostels || []);
      }
    } catch (err) {
      console.error('Failed to load wardens:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const isWardenActive = (w) => {
    const s = typeof w === 'string' ? w : w?.status;
    return s === 'Active' || s === 'approved';
  };

  const generateAdminTempPassword = (name = '') => {
    const clean = (name || 'War').replace(/[^a-zA-Z]/g, '');
    let letters = clean.slice(0, 3);
    if (letters.length < 3) {
      letters = (letters + 'WAR').slice(0, 3);
    }
    const formattedLetters = letters.charAt(0).toUpperCase() + letters.slice(1).toLowerCase();
    const digits = String(Math.floor(10000 + Math.random() * 90000));
    return `${formattedLetters}${digits}`;
  };

  const generateTemporaryPassword = () => {
    setFormData((prev) => ({ ...prev, password: generateAdminTempPassword(prev.name) }));
  };

  const openCreateModal = () => {
    setEditingWarden(null);
    setFormData({
      name: '',
      email: '',
      password: generateAdminTempPassword(''),
      phone: '',
      assignedHostel: hostels[0]?._id || '',
      status: 'Active',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (warden) => {
    setEditingWarden(warden);
    setFormData({
      name: warden.name || '',
      email: warden.email || '',
      password: '',
      phone: warden.phone || '',
      assignedHostel: warden.assignedHostel?._id || '',
      status: isWardenActive(warden) ? 'Active' : 'Inactive',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      if (editingWarden) {
        await updateAdminWarden(editingWarden._id, formData);
        setIsModalOpen(false);
      } else {
        const res = await createAdminWarden(formData);
        const assignedHostelObj = hostels.find((h) => h._id === formData.assignedHostel);
        setCreatedCredentials({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          hostelName: assignedHostelObj ? `${assignedHostelObj.name} (${assignedHostelObj.code})` : 'Unassigned',
        });
        setIsModalOpen(false);
      }
      await fetchData();
    } catch (err) {
      console.error('Failed to save warden:', err);
      setFormError(err.response?.data?.message || 'Error provisioning warden account.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleCopyCredentials = () => {
    if (!createdCredentials) return;
    const textToCopy = `HOSTELIO WARDEN PORTAL CREDENTIALS\n` +
      `----------------------------------------\n` +
      `Portal URL: ${window.location.origin}/login\n` +
      `Warden Name: ${createdCredentials.name}\n` +
      `Email: ${createdCredentials.email}\n` +
      `Temporary Password: ${createdCredentials.password}\n` +
      `Assigned Residence: ${createdCredentials.hostelName}\n` +
      `----------------------------------------\n` +
      `Please log in and update your profile.`;

    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleToggleStatus = async (warden) => {
    const isActivating = !isWardenActive(warden);
    const actionText = isActivating ? 'activate' : 'deactivate';

    if (
      window.confirm(
        `Are you sure you want to ${actionText} ${warden.name}'s account? ${
          !isActivating ? 'The warden will immediately be unable to log in.' : ''
        }`
      )
    ) {
      try {
        if (isActivating) {
          await activateAdminWarden(warden._id);
        } else {
          await deactivateAdminWarden(warden._id);
        }
        await fetchData();
      } catch (err) {
        console.error('Failed to toggle status:', err);
        alert(err.response?.data?.message || 'Status update failed.');
      }
    }
  };

  const openReassignModal = (warden) => {
    setReassignModalWarden(warden);
    setNewAssignedHostelId(warden.assignedHostel?._id || '');
  };

  const handleReassignSubmit = async (e) => {
    e.preventDefault();
    if (!reassignModalWarden) return;
    setReassignLoading(true);

    try {
      await reassignWardenHostel(reassignModalWarden._id, newAssignedHostelId);
      setReassignModalWarden(null);
      await fetchData();
    } catch (err) {
      console.error('Failed to reassign hostel:', err);
      alert(err.response?.data?.message || 'Reassignment failed.');
    } finally {
      setReassignLoading(false);
    }
  };

  const handleDelete = async (wardenId, wardenName) => {
    if (
      window.confirm(
        `Are you sure you want to permanently delete warden ${wardenName}? To temporarily disable access, use Deactivate instead.`
      )
    ) {
      try {
        await deleteAdminWarden(wardenId);
        await fetchData();
      } catch (err) {
        console.error('Failed to delete warden:', err);
        alert(err.response?.data?.message || 'Failed to delete warden.');
      }
    }
  };

  const filteredWardens = wardens.filter((w) => {
    const q = searchTerm.toLowerCase();
    const name = w.name?.toLowerCase() || '';
    const email = w.email?.toLowerCase() || '';
    const hostelName = w.assignedHostel?.name?.toLowerCase() || '';
    const hostelCode = w.assignedHostel?.code?.toLowerCase() || '';
    return name.includes(q) || email.includes(q) || hostelName.includes(q) || hostelCode.includes(q);
  });

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Personnel Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Warden Account Provisioning
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Create warden accounts, generate temporary credentials, and manage residence wing assignments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchData}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200 cursor-pointer shrink-0"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>
          <Button
            size="md"
            variant="primary"
            icon={<PlusCircle className="w-4 h-4" />}
            onClick={openCreateModal}
          >
            + Add New Warden
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search wardens by name, email, or assigned hostel..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500 shrink-0">
          {filteredWardens.length} {filteredWardens.length === 1 ? 'Warden' : 'Wardens'}
        </span>
      </div>

      {/* Wardens Table */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">
            Loading wardens from database...
          </p>
        </div>
      ) : filteredWardens.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-3">
          <p className="text-base font-bold text-slate-800">No wardens found</p>
          <p className="text-xs text-slate-500">
            Click "Provision Warden" to create a new warden account for a residential block.
          </p>
          <Button size="sm" variant="primary" onClick={openCreateModal}>
            Provision First Warden
          </Button>
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden border-slate-200 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 sm:px-6">Warden Details</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Assigned Residence</th>
                  <th className="py-3.5 px-4">Account Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredWardens.map((w) => {
                  const isActive = isWardenActive(w);
                  return (
                    <tr key={w._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl font-bold flex items-center justify-center text-xs shrink-0 ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {w.name?.charAt(0) || 'W'}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{w.name}</p>
                            <p className="text-[11px] text-slate-500">{w.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <p className="text-slate-800 font-semibold">{w.phone || '—'}</p>
                      </td>

                      <td className="py-4 px-4">
                        {w.assignedHostel ? (
                          <div className="flex items-center justify-between gap-2 max-w-[220px]">
                            <div>
                              <p className="font-bold text-slate-900">{w.assignedHostel.name}</p>
                              <p className="text-[11px] text-indigo-600 font-semibold">
                                {w.assignedHostel.code} • {w.assignedHostel.type}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => openReassignModal(w)}
                              className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold underline shrink-0 cursor-pointer"
                            >
                              Change
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-rose-500 italic text-[11px]">Unassigned</span>
                            <button
                              type="button"
                              onClick={() => openReassignModal(w)}
                              className="text-[10px] text-indigo-600 font-bold underline cursor-pointer"
                            >
                              Assign
                            </button>
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <Badge variant={isActive ? 'success' : 'danger'} dot>
                          {isActive ? 'Active' : 'Deactivated'}
                        </Badge>
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Toggle Active / Deactivate */}
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(w)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isActive
                                ? 'text-amber-600 hover:bg-amber-50'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={isActive ? 'Deactivate Warden Account' : 'Activate Warden Account'}
                          >
                            <Power className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(w)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit Warden Profile"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(w._id, w.name)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Warden"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Success Credential Card Modal (Shown after warden provisioning) */}
      {createdCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-emerald-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center font-bold text-xs">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Warden Account Provisioned</h3>
                  <p className="text-[11px] text-slate-500">Share these initial login credentials</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Warden Name:</span>
                <span className="font-bold text-slate-900">{createdCredentials.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Login Email:</span>
                <span className="font-mono font-bold text-slate-900">{createdCredentials.email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Temporary Password:</span>
                <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                  {createdCredentials.password}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Assigned Block:</span>
                <span className="font-semibold text-emerald-800">{createdCredentials.hostelName}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Passwords are cryptographically hashed with PBKDF2/SHA-512. The password will not be displayed again once this dialog is closed.
            </p>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 border-t border-slate-100">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleCopyCredentials}
                icon={isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              >
                {isCopied ? 'Copied to Clipboard!' : 'Copy Login Details'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setCreatedCredentials(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Warden Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs">
                  <UserCheck className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingWarden ? 'Edit Warden Account' : 'Provision New Warden'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Warden Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Virat Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Email Address (Login Identity)</label>
                <input
                  type="email"
                  required
                  disabled={!!editingWarden}
                  placeholder="e.g. virat.sharma@rkgit.edu.in"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden disabled:opacity-60"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block font-semibold text-slate-700">
                    {editingWarden ? 'Reset Password (Leave blank to keep current)' : 'Initial Password'}
                  </label>
                  {!editingWarden && (
                    <button
                      type="button"
                      onClick={generateTemporaryPassword}
                      className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Key className="w-3 h-3" />
                      <span>Generate Temp Pass</span>
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required={!editingWarden}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Contact Phone</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Account Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Assigned Hostel Residence</label>
                <select
                  value={formData.assignedHostel}
                  onChange={(e) => setFormData({ ...formData, assignedHostel: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                >
                  <option value="">-- Select Assigned Hostel --</option>
                  {hostels.map((h) => (
                    <option key={h._id} value={h._id}>
                      {h.name} ({h.code} • {h.type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={formLoading}
                >
                  {editingWarden ? 'Update Warden' : 'Provision Account'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hostel Reassignment Modal Dialog */}
      {reassignModalWarden && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Reassign Hostel Wing</h3>
              <button
                type="button"
                onClick={() => setReassignModalWarden(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Select the new residential block for{' '}
              <strong className="text-slate-900">{reassignModalWarden.name}</strong>.
            </p>

            <form onSubmit={handleReassignSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Target Hostel</label>
                <select
                  value={newAssignedHostelId}
                  onChange={(e) => setNewAssignedHostelId(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-hidden"
                >
                  <option value="">-- Unassigned --</option>
                  {hostels.map((h) => (
                    <option key={h._id} value={h._id}>
                      {h.name} ({h.code} • {h.type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setReassignModalWarden(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={reassignLoading}
                >
                  Confirm Reassignment
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminWardens;
