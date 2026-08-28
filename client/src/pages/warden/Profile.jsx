import { useState, useEffect } from 'react';
import {
  User,
  Building2,
  Mail,
  Phone,
  ShieldCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  Lock,
  KeyRound,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { updateProfile, getWardenHostel, changePassword } from '../../services/api.js';

const WardenProfile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [assignedHostel, setAssignedHostel] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const fetchHostel = async () => {
      try {
        const res = await getWardenHostel();
        if (res.data?.success) {
          setAssignedHostel(res.data.data?.hostel || null);
        }
      } catch (err) {
        console.error('Failed to load hostel for warden profile:', err);
      }
    };

    fetchHostel();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const res = await updateProfile(formData);
      if (res.data?.success) {
        updateUser(res.data.data.user);
        setMessage({ type: 'success', text: 'Profile details successfully updated.' });
      }
    } catch (err) {
      console.error('Profile update failed:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Warden Credentials</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          My Account & Profile
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your personal details, assigned hostel block information, and account security.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start gap-2.5 ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <p className="font-semibold">{message.text}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Assigned Residence & Identity Card */}
        <div className="space-y-6">
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center font-bold text-lg shadow-xs shrink-0">
                {user?.name?.charAt(0) || 'W'}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">System Role</span>
                <Badge variant="success">Hostel Warden</Badge>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Account Status</span>
                <span className="font-semibold text-slate-800">{user?.status || 'Active'}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 font-medium">Residential Wing</span>
                <span className="font-bold text-emerald-700">{assignedHostel?.name || 'Assigned Block'}</span>
              </div>
            </div>
          </Card>

          {assignedHostel && (
            <Card padding="lg" className="border-emerald-200 bg-emerald-50/40 space-y-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  Assigned Residence
                </h3>
              </div>
              <p className="text-base font-bold text-slate-900">{assignedHostel.name}</p>
              <p className="text-xs text-emerald-700 font-semibold">
                {assignedHostel.code} • {assignedHostel.type} Wing
              </p>
              <p className="text-[11px] text-slate-600">
                {assignedHostel.location || 'University Campus'}
              </p>
            </Card>
          )}
        </div>

        {/* Right Column: Edit Profile Form + Change Password Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information Form Card */}
          <Card padding="lg" className="space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Update your administrative contact information.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Full Name</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full h-10 pl-9 pr-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-emerald-600 outline-hidden transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Email Address (Fixed)</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      disabled
                      value={user?.email || ''}
                      className="w-full h-10 pl-9 pr-3.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-500 outline-hidden cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Contact Phone Number</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="+91 98765 11223"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full h-10 pl-9 pr-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-emerald-600 outline-hidden transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isLoading}
                  icon={<Save className="w-4 h-4" />}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Change Password Card */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <KeyRound className="w-4 h-4 text-emerald-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900">Account Security & Password</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your warden portal password to maintain secure residential operations.
                </p>
              </div>
            </div>

            <WardenChangePasswordSection />
          </Card>
        </div>
      </div>
    </div>
  );
};

const WardenChangePasswordSection = () => {
  const [pwdData, setPwdData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handlePwdSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (pwdData.newPassword !== pwdData.confirmPassword) {
      setFeedback({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    if (pwdData.newPassword.length < 6) {
      setFeedback({ type: 'error', text: 'Password must be at least 6 characters in length.' });
      return;
    }

    setLoading(true);
    try {
      const res = await changePassword({
        currentPassword: pwdData.currentPassword,
        newPassword: pwdData.newPassword,
      });

      if (res.data?.success) {
        setFeedback({ type: 'success', text: 'Password changed successfully.' });
        setPwdData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update password. Please check your current password.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handlePwdSubmit} className="space-y-4 text-xs">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <span className="font-semibold">{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="space-y-1.5">
          <label className="block font-semibold text-slate-700">Current Password</label>
          <div className="relative">
            <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              placeholder="••••••••"
              value={pwdData.currentPassword}
              onChange={(e) => setPwdData({ ...pwdData, currentPassword: e.target.value })}
              className="w-full h-10 pl-9 pr-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-emerald-600 outline-hidden transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-semibold text-slate-700">New Password</label>
          <div className="relative">
            <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              placeholder="Min 6 chars"
              value={pwdData.newPassword}
              onChange={(e) => setPwdData({ ...pwdData, newPassword: e.target.value })}
              className="w-full h-10 pl-9 pr-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-emerald-600 outline-hidden transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-semibold text-slate-700">Confirm Password</label>
          <div className="relative">
            <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              placeholder="Re-enter password"
              value={pwdData.confirmPassword}
              onChange={(e) => setPwdData({ ...pwdData, confirmPassword: e.target.value })}
              className="w-full h-10 pl-9 pr-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-emerald-600 outline-hidden transition-all placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <Button
          type="submit"
          variant="secondary"
          size="md"
          isLoading={loading}
          icon={<KeyRound className="w-4 h-4" />}
        >
          Update Password
        </Button>
      </div>
    </form>
  );
};

export default WardenProfile;
