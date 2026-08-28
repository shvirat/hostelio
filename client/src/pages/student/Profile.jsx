import { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  BookOpen,
  Hash,
  Save,
  CheckCircle2,
  AlertCircle,
  Shield,
  Building2,
  Users,
  Lock,
  KeyRound,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { changePassword } from '../../services/api.js';

const StudentProfile = () => {
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    course: user?.course || '',
    year: user?.year || '1st Year',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      await updateUser({
        name: formData.name,
        phone: formData.phone,
        course: formData.course,
        year: formData.year,
      });

      setSuccessMessage('Your profile information has been saved successfully.');
    } catch (err) {
      console.error('Failed to update profile:', err);
      setErrorMessage(
        err.response?.data?.message || err.message || 'Unable to update profile. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const isFemale = user?.gender === 'female';

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <User className="w-3.5 h-3.5" />
            <span>Account Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Student Profile
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your personal profile, contact information, and account security credentials.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isFemale ? 'rose' : 'indigo'}>
            {isFemale ? 'Female Student (Girls Hostels)' : 'Male Student (Boys Hostels)'}
          </Badge>
          <Badge variant="indigo">Verified Student</Badge>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Profile Updated</p>
            <p className="text-[11px] text-emerald-700 mt-0.5">{successMessage}</p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-xs text-rose-800">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Error Updating Profile</p>
            <p className="text-[11px] text-rose-700 mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Account Details (Read-only Summary) */}
        <div className="space-y-6">
          <Card padding="lg" className="space-y-5">
            <div className="flex flex-col items-center text-center space-y-3 pb-4 border-b border-slate-100">
              <div
                className={`w-20 h-20 text-white rounded-3xl flex items-center justify-center text-3xl font-extrabold shadow-md ${
                  isFemale ? 'bg-rose-600' : 'bg-indigo-600'
                }`}
              >
                {user?.name?.charAt(0) || 'S'}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{user?.name}</h2>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                Active Student
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Gender Policy</span>
                <span className="text-slate-900 font-bold capitalize">{user?.gender || 'male'}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Student Roll No</span>
                <span className="text-slate-900 font-bold">{user?.studentId || '—'}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Academic Batch</span>
                <span className="text-indigo-600 font-bold">{user?.year || '1st Year'}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Account Role</span>
                <span className="text-slate-900 font-semibold uppercase">{user?.role || 'student'}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 font-medium">Hostel Status</span>
                <span className={user?.allocatedRoom ? 'text-emerald-600 font-bold' : 'text-amber-600 font-semibold'}>
                  {user?.allocatedRoom ? 'Room Allocated' : 'No Room Allocated'}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Edit Profile Form + Change Password Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Details Card */}
          <Card padding="lg" className="space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Personal & Academic Details</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Keep your contact details up to date for official hostel and warden communication.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="e.g. Rahul Sharma"
                icon={<User className="w-4 h-4" />}
                value={formData.name}
                onChange={(e) => updateField('name', e.target.value)}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Email Address (Fixed)"
                  type="email"
                  icon={<Mail className="w-4 h-4" />}
                  value={user?.email || ''}
                  disabled
                  className="opacity-70 bg-slate-100 cursor-not-allowed"
                />

                <Input
                  label="Student Roll No (Immutable)"
                  icon={<Hash className="w-4 h-4" />}
                  value={user?.studentId || ''}
                  disabled
                  className="opacity-70 bg-slate-100 cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Phone Number"
                  type="tel"
                  placeholder="+91 98765 43210"
                  icon={<Phone className="w-4 h-4" />}
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Academic Year</label>
                  <select
                    value={formData.year}
                    onChange={(e) => updateField('year', e.target.value)}
                    className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                  >
                    <option value="1st Year">1st Year (Freshman)</option>
                    <option value="2nd Year">2nd Year (Sophomore)</option>
                    <option value="3rd Year">3rd Year (Junior)</option>
                    <option value="4th Year">4th Year (Senior)</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>
              </div>

              <Input
                label="Degree / Branch / Course"
                placeholder="e.g. B.Tech Computer Science & Engg."
                icon={<BookOpen className="w-4 h-4" />}
                value={formData.course}
                onChange={(e) => updateField('course', e.target.value)}
              />

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isLoading}
                  icon={<Save className="w-4 h-4" />}
                >
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Change Password Card */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <KeyRound className="w-4 h-4 text-indigo-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900">Account Security & Password</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your account password to maintain security.
                </p>
              </div>
            </div>

            <StudentChangePasswordSection />
          </Card>
        </div>
      </div>
    </div>
  );
};

const StudentChangePasswordSection = () => {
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
              className="w-full h-10 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all placeholder:text-slate-400"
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
              className="w-full h-10 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all placeholder:text-slate-400"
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
              className="w-full h-10 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all placeholder:text-slate-400"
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

export default StudentProfile;
