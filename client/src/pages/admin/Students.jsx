import { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  Building2,
  DoorOpen,
  GraduationCap,
  Mail,
  Phone,
  Filter,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  UserPlus,
  Clock,
  XCircle,
  ShieldAlert,
  ShieldCheck,
  Eye,
  KeyRound,
  Copy,
  Check,
  X,
  Edit,
  Trash2,
  Sparkles,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import {
  getAdminStudents,
  updateStudentStatus,
  createStudentByAdmin,
  updateStudentDetails,
  deleteStudent,
  getHostels,
} from '../../services/api.js';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected' | 'suspended'
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [allocationFilter, setAllocationFilter] = useState('All');

  // Status metrics counters
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    suspended: 0,
    allocated: 0,
  });

  // Modal States
  const [selectedStudentForView, setSelectedStudentForView] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);

  // New Student Form
  const [newStudentForm, setNewStudentForm] = useState({
    name: '',
    email: '',
    studentId: '',
    gender: 'male',
    course: 'B.Tech CSE',
    academicYear: 1,
    phone: '',
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState(null);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [isCopied, setIsCopied] = useState(false);

  // Action Loading
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  const fetchStudentsData = async () => {
    try {
      setIsLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;
      if (genderFilter) params.gender = genderFilter;
      if (yearFilter) params.year = yearFilter;
      if (allocationFilter === 'Allocated') params.allocation = 'allocated';
      if (allocationFilter === 'Unallocated') params.allocation = 'unallocated';

      const [studentsRes, hostelsRes] = await Promise.all([
        getAdminStudents(params),
        getHostels(),
      ]);

      if (studentsRes.data?.success) {
        const data = studentsRes.data.data;
        setStudents(data.students || []);
        setCounts({
          total: data.total || data.count || 0,
          pending: data.pendingCount || 0,
          approved: data.approvedCount || 0,
          rejected: data.rejectedCount || 0,
          suspended: data.suspendedCount || 0,
          allocated: data.allocatedCount || 0,
        });
      }

      if (hostelsRes.data?.success) {
        setHostels(hostelsRes.data.data?.hostels || []);
      }
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudentsData();
    }, 200);
    return () => clearTimeout(timer);
  }, [statusFilter, searchTerm, genderFilter, yearFilter, allocationFilter]);

  const handleStatusChange = async (studentId, nextStatus, reason = '') => {
    try {
      setActionLoadingId(studentId);
      await updateStudentStatus(studentId, {
        status: nextStatus,
        rejectionReason: reason,
      });
      setShowRejectInput(false);
      setRejectReason('');
      if (selectedStudentForView) {
        setSelectedStudentForView((prev) =>
          prev ? { ...prev, status: nextStatus, rejectionReason: reason } : null
        );
      }
      await fetchStudentsData();
    } catch (err) {
      console.error('Failed to update student status:', err);
      alert(err.response?.data?.message || 'Failed to update student status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setAddError(null);
    setAddLoading(true);

    try {
      const res = await createStudentByAdmin(newStudentForm);
      if (res.data?.success) {
        setCreatedCredentials({
          name: newStudentForm.name,
          email: newStudentForm.email,
          studentId: newStudentForm.studentId,
          password: res.data.data?.temporaryPassword,
        });
        setNewStudentForm({
          name: '',
          email: '',
          studentId: '',
          gender: 'male',
          course: 'B.Tech CSE',
          academicYear: 1,
          phone: '',
        });
        await fetchStudentsData();
      }
    } catch (err) {
      console.error('Failed to create student:', err);
      setAddError(err.response?.data?.message || 'Failed to create student account.');
    } finally {
      setAddLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!studentToEdit) return;

    try {
      setActionLoadingId(studentToEdit._id);
      await updateStudentDetails(studentToEdit._id, studentToEdit);
      setIsEditModalOpen(false);
      setStudentToEdit(null);
      await fetchStudentsData();
    } catch (err) {
      console.error('Failed to update student details:', err);
      alert(err.response?.data?.message || 'Failed to update student details.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (studentId) => {
    if (!window.confirm('Are you sure you want to delete this student account permanently?')) {
      return;
    }

    try {
      setActionLoadingId(studentId);
      await deleteStudent(studentId);
      await fetchStudentsData();
    } catch (err) {
      console.error('Failed to delete student:', err);
      alert(err.response?.data?.message || 'Failed to delete student.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getStatusBadge = (status) => {
    if (status === 'pending') {
      return (
        <Badge variant="warning" dot>
          Pending Review
        </Badge>
      );
    }
    if (status === 'approved' || status === 'Active' || !status) {
      return (
        <Badge variant="success" dot>
          Approved
        </Badge>
      );
    }
    if (status === 'rejected') {
      return (
        <Badge variant="danger" dot>
          Rejected
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" dot>
        Suspended
      </Badge>
    );
  };

  return (
    <div className="space-y-6 w-full">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Student Verification & Registry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Student Verification & Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review incoming student registration applications, approve institution credentials, or provision accounts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchStudentsData}
            className="p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>
          <Button
            size="md"
            variant="primary"
            icon={<UserPlus className="w-4 h-4" />}
            onClick={() => {
              setCreatedCredentials(null);
              setAddError(null);
              setIsAddModalOpen(true);
            }}
          >
            + Add Student
          </Button>
        </div>
      </div>

      {/* 4 Status Tabs Filter */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'all', label: 'All Students', count: counts.total },
          {
            id: 'pending',
            label: 'Pending Verification',
            count: counts.pending,
            highlight: counts.pending > 0,
          },
          { id: 'approved', label: 'Approved Students', count: counts.approved },
          { id: 'rejected', label: 'Rejected Applications', count: counts.rejected },
          { id: 'suspended', label: 'Suspended', count: counts.suspended },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === tab.id
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                statusFilter === tab.id
                  ? 'bg-white/20 text-white'
                  : tab.highlight
                  ? 'bg-amber-100 text-amber-800 animate-pulse'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Filter Toolbar */}
      <Card padding="md" className="bg-white">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, roll #, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
            />
          </div>

          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:border-indigo-600 outline-hidden"
          >
            <option value="">All Genders</option>
            <option value="male">Male (Boys Hostel)</option>
            <option value="female">Female (Girls Hostel)</option>
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:border-indigo-600 outline-hidden"
          >
            <option value="">All Academic Batches</option>
            <option value="1">1st Year (Freshmen)</option>
            <option value="2">2nd Year (Sophomores)</option>
            <option value="3">3rd Year (Juniors)</option>
            <option value="4">4th Year (Seniors)</option>
          </select>

          <select
            value={allocationFilter}
            onChange={(e) => setAllocationFilter(e.target.value)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:border-indigo-600 outline-hidden"
          >
            <option value="All">All Room States</option>
            <option value="Allocated">Allocated to Room</option>
            <option value="Unallocated">No Room Allocated</option>
          </select>
        </div>
      </Card>

      {/* Students Data Table */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">Loading student records...</p>
        </div>
      ) : students.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8 space-y-3">
          <Users className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No student records found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {statusFilter === 'pending'
              ? 'There are currently no pending student verification requests.'
              : 'No student accounts match the selected filters.'}
          </p>
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Student Info</th>
                  <th className="py-3.5 px-4">Student ID / Roll</th>
                  <th className="py-3.5 px-4">Gender & Batch</th>
                  <th className="py-3.5 px-4">Verification Status</th>
                  <th className="py-3.5 px-4">Room Allocation</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => {
                  const isPending = student.status === 'pending';
                  const isApproved = student.status === 'approved' || student.status === 'Active' || !student.status;
                  const isSuspended = student.status === 'suspended' || student.status === 'Suspended';
                  const isRejected = student.status === 'rejected';

                  return (
                    <tr
                      key={student._id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isPending ? 'bg-amber-50/30' : ''
                      }`}
                    >
                      {/* Student Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs ${
                              student.gender === 'female'
                                ? 'bg-rose-50 text-rose-600'
                                : 'bg-indigo-50 text-indigo-600'
                            }`}
                          >
                            {student.name?.charAt(0) || 'S'}
                          </div>
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-900">{student.name}</p>
                            <p className="text-[11px] text-slate-500 flex items-center gap-1">
                              <Mail className="w-3 h-3 text-slate-400" />
                              <span>{student.email}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Student ID */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                          {student.studentId || '—'}
                        </span>
                      </td>

                      {/* Gender & Batch */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <Badge variant={student.gender === 'female' ? 'rose' : 'indigo'}>
                            {student.gender === 'female' ? 'Female' : 'Male'}
                          </Badge>
                          <p className="text-[11px] text-slate-600 font-semibold">
                            {student.year || `${student.academicYear || 1}st Year`} • {student.course || 'Student'}
                          </p>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {getStatusBadge(student.status)}
                          {isRejected && student.rejectionReason && (
                            <p className="text-[10px] text-rose-600 line-clamp-1 italic">
                              "{student.rejectionReason}"
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Room Allocation */}
                      <td className="py-3.5 px-4">
                        {student.allocatedRoom ? (
                          <div className="space-y-0.5">
                            <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/80 inline-flex items-center gap-1 text-[11px]">
                              <DoorOpen className="w-3 h-3" />
                              Room {student.allocatedRoom.roomNumber}
                            </span>
                            <p className="text-[10px] text-slate-500">
                              {student.allocatedRoom.hostel?.name || 'Hostel Block'}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Unallocated</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Review / View */}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStudentForView(student);
                              setShowRejectInput(false);
                              setRejectReason('');
                            }}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 transition-colors cursor-pointer"
                            title="View Application"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* 1-Click Approve (If Pending) */}
                          {isPending && (
                            <Button
                              size="xs"
                              variant="primary"
                              isLoading={actionLoadingId === student._id}
                              onClick={() => handleStatusChange(student._id, 'approved')}
                              icon={<CheckCircle2 className="w-3 h-3" />}
                            >
                              Approve
                            </Button>
                          )}

                          {/* Suspend / Reactivate Shortcuts */}
                          {isApproved && (
                            <button
                              type="button"
                              disabled={actionLoadingId === student._id}
                              onClick={() => handleStatusChange(student._id, 'suspended')}
                              className="px-2 py-1 rounded-lg text-[10px] font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors cursor-pointer"
                            >
                              Suspend
                            </button>
                          )}

                          {isSuspended && (
                            <button
                              type="button"
                              disabled={actionLoadingId === student._id}
                              onClick={() => handleStatusChange(student._id, 'approved')}
                              className="px-2 py-1 rounded-lg text-[10px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
                            >
                              Reactivate
                            </button>
                          )}

                          {/* Edit Details */}
                          <button
                            type="button"
                            onClick={() => {
                              setStudentToEdit(student);
                              setIsEditModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Edit Student Record"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete (if unallocated) */}
                          {!student.allocatedRoom && (
                            <button
                              type="button"
                              onClick={() => handleDelete(student._id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete Student"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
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

      {/* VIEW & VERIFICATION APPLICATION MODAL */}
      {selectedStudentForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Student Application Review</h3>
                  <p className="text-[11px] text-slate-500">
                    Registered on {new Date(selectedStudentForView.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedStudentForView(null);
                  setShowRejectInput(false);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Summary Card */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-slate-900 text-sm">{selectedStudentForView.name}</p>
                  <p className="text-[11px] text-slate-500">{selectedStudentForView.email}</p>
                </div>
                {getStatusBadge(selectedStudentForView.status)}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Student Roll / ID</span>
                  <p className="font-mono font-bold text-slate-800 text-xs mt-0.5">
                    {selectedStudentForView.studentId}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Gender</span>
                  <p className="font-bold text-slate-800 text-xs mt-0.5 capitalize">
                    {selectedStudentForView.gender}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Academic Batch</span>
                  <p className="font-bold text-slate-800 text-xs mt-0.5">
                    {selectedStudentForView.year || `${selectedStudentForView.academicYear || 1}st Year`}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Course / Branch</span>
                  <p className="font-bold text-slate-800 text-xs mt-0.5">
                    {selectedStudentForView.course || 'General'}
                  </p>
                </div>
              </div>

              {selectedStudentForView.phone && (
                <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-[11px] text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>Phone: {selectedStudentForView.phone}</span>
                </div>
              )}
            </div>

            {/* Rejection Note (If already rejected) */}
            {selectedStudentForView.status === 'rejected' && selectedStudentForView.rejectionReason && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 space-y-1">
                <span className="font-bold block">Rejection Reason Stored:</span>
                <p className="text-[11px]">{selectedStudentForView.rejectionReason}</p>
              </div>
            )}

            {/* Optional Rejection Input Form */}
            {showRejectInput && (
              <div className="p-4 bg-rose-50/60 border border-rose-200 rounded-2xl space-y-2.5 text-xs">
                <label className="block font-bold text-rose-900">
                  Specify Reason for Rejection (Optional)
                </label>
                <textarea
                  rows={2}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Roll number not matched in college ERP directory..."
                  className="w-full p-2.5 bg-white border border-rose-200 rounded-xl text-xs outline-hidden focus:border-rose-600"
                />
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowRejectInput(false)}
                    className="px-3 py-1.5 rounded-lg text-slate-600 text-xs font-semibold hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <Button
                    size="xs"
                    variant="danger"
                    isLoading={actionLoadingId === selectedStudentForView._id}
                    onClick={() =>
                      handleStatusChange(selectedStudentForView._id, 'rejected', rejectReason)
                    }
                  >
                    Confirm Rejection
                  </Button>
                </div>
              </div>
            )}

            {/* Verification Actions Bar */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div>
                {selectedStudentForView.status === 'pending' && !showRejectInput && (
                  <button
                    type="button"
                    onClick={() => setShowRejectInput(true)}
                    className="text-xs font-bold text-rose-600 hover:text-rose-800 underline cursor-pointer"
                  >
                    Reject Application
                  </button>
                )}
                {selectedStudentForView.status === 'approved' && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedStudentForView._id, 'suspended')}
                    className="text-xs font-bold text-amber-600 hover:text-amber-800 underline cursor-pointer"
                  >
                    Suspend Student
                  </button>
                )}
                {selectedStudentForView.status === 'suspended' && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedStudentForView._id, 'approved')}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-800 underline cursor-pointer"
                  >
                    Reactivate Account
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setSelectedStudentForView(null)}
                >
                  Close
                </Button>
                {selectedStudentForView.status === 'pending' && (
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    isLoading={actionLoadingId === selectedStudentForView._id}
                    onClick={() => handleStatusChange(selectedStudentForView._id, 'approved')}
                    icon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    Approve Student
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE STUDENT BY ADMIN MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add Verified Student</h3>
                  <p className="text-[11px] text-slate-500">
                    Direct admin provisioning with secure temporary password
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Created Credentials Confirmation View */}
            {createdCredentials ? (
              <div className="space-y-4 py-2">
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Student Provisioned Successfully (Auto-Approved)</span>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-emerald-100 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Name:</span>
                      <strong className="text-slate-900">{createdCredentials.name}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Student ID:</span>
                      <strong className="font-mono text-slate-900">{createdCredentials.studentId}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Email:</span>
                      <strong className="text-slate-900">{createdCredentials.email}</strong>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                      <span className="text-slate-500 font-bold">Temporary Password:</span>
                      <span className="font-mono font-black text-indigo-700 bg-indigo-50 px-2 py-1 rounded text-sm">
                        {createdCredentials.password}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-emerald-700">
                    Please copy and share these credentials with the student. They will be required to change their password on first login.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    icon={isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    onClick={() =>
                      copyToClipboard(
                        `Hostelio Student Login:\nEmail: ${createdCredentials.email}\nTemporary Password: ${createdCredentials.password}`
                      )
                    }
                  >
                    {isCopied ? 'Copied!' : 'Copy Credentials'}
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => {
                      setCreatedCredentials(null);
                      setIsAddModalOpen(false);
                    }}
                  >
                    Done
                  </Button>
                </div>
              </div>
            ) : (
              /* Create Student Form */
              <form onSubmit={handleCreateStudent} className="space-y-4 text-xs">
                {addError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{addError}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Virat Sharma"
                    value={newStudentForm.name}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, name: e.target.value })}
                    className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">College Email</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. virat.sharma@rkgit.edu.in"
                      value={newStudentForm.email}
                      onChange={(e) => setNewStudentForm({ ...newStudentForm, email: e.target.value })}
                      className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Student ID / Roll #</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 2400330100X"
                      value={newStudentForm.studentId}
                      onChange={(e) =>
                        setNewStudentForm({ ...newStudentForm, studentId: e.target.value })
                      }
                      className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Gender</label>
                    <select
                      value={newStudentForm.gender}
                      onChange={(e) =>
                        setNewStudentForm({ ...newStudentForm, gender: e.target.value })
                      }
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                    >
                      <option value="male">Male (Boys Hostel)</option>
                      <option value="female">Female (Girls Hostel)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Academic Batch</label>
                    <select
                      value={newStudentForm.academicYear}
                      onChange={(e) =>
                        setNewStudentForm({
                          ...newStudentForm,
                          academicYear: Number(e.target.value),
                        })
                      }
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                    >
                      <option value={1}>1st Year (Freshman)</option>
                      <option value={2}>2nd Year (Sophomore)</option>
                      <option value={3}>3rd Year (Junior)</option>
                      <option value={4}>4th Year (Senior)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Course / Branch</label>
                    <input
                      type="text"
                      placeholder="e.g. B.Tech CSE"
                      value={newStudentForm.course}
                      onChange={(e) =>
                        setNewStudentForm({ ...newStudentForm, course: e.target.value })
                      }
                      className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Phone (Optional)</label>
                    <input
                      type="tel"
                      placeholder="9876543210"
                      value={newStudentForm.phone}
                      onChange={(e) =>
                        setNewStudentForm({ ...newStudentForm, phone: e.target.value })
                      }
                      className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                    />
                  </div>
                </div>

                <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 flex items-start gap-2 text-[11px] text-indigo-900">
                  <KeyRound className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>
                    A secure 8-character temporary password (first 3 letters of name + 5 random numbers, e.g. <strong>Vir84920</strong>) will be auto-generated. The student will be prompted to set a permanent password on first login.
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() => setIsAddModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="md" isLoading={addLoading}>
                    Provision & Generate Credentials
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* EDIT STUDENT DETAILS MODAL */}
      {isEditModalOpen && studentToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Edit Student Record</h3>
                  <p className="text-[11px] text-slate-500">Update student enrollment and batch info</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={studentToEdit.name}
                  onChange={(e) => setStudentToEdit({ ...studentToEdit, name: e.target.value })}
                  className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Student ID / Roll #</label>
                  <input
                    type="text"
                    required
                    value={studentToEdit.studentId}
                    onChange={(e) => setStudentToEdit({ ...studentToEdit, studentId: e.target.value })}
                    className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Email Address</label>
                  <input
                    type="email"
                    required
                    value={studentToEdit.email}
                    onChange={(e) => setStudentToEdit({ ...studentToEdit, email: e.target.value })}
                    className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Gender</label>
                  <select
                    value={studentToEdit.gender}
                    onChange={(e) => setStudentToEdit({ ...studentToEdit, gender: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  >
                    <option value="male">Male (Boys Hostel)</option>
                    <option value="female">Female (Girls Hostel)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Academic Year</label>
                  <select
                    value={studentToEdit.academicYear || 1}
                    onChange={(e) =>
                      setStudentToEdit({
                        ...studentToEdit,
                        academicYear: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Course / Branch</label>
                  <input
                    type="text"
                    value={studentToEdit.course || ''}
                    onChange={(e) => setStudentToEdit({ ...studentToEdit, course: e.target.value })}
                    className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Phone</label>
                  <input
                    type="tel"
                    value={studentToEdit.phone || ''}
                    onChange={(e) => setStudentToEdit({ ...studentToEdit, phone: e.target.value })}
                    className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="md" isLoading={actionLoadingId === studentToEdit._id}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStudents;
