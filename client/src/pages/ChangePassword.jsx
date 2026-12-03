import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, KeyRound, CheckCircle2, AlertCircle, LogOut, ArrowLeft, Building2 } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { changePassword } from '../services/api.js';

const ChangePassword = () => {
  const { user, logout, setAuthUser } = useAuth();
  const navigate = useNavigate();

  const isFirstTimeSetup = !!user?.mustChangePassword;

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRoleRedirect = (role) => {
    if (role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    } else if (role === 'warden') {
      navigate('/warden/dashboard', { replace: true });
    } else {
      navigate('/student/dashboard', { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!isFirstTimeSetup && !formData.currentPassword) {
      setErrorMessage('Current password is required.');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setErrorMessage('New passwords do not match.');
      return;
    }

    if (formData.newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        newPassword: formData.newPassword,
      };
      if (!isFirstTimeSetup || formData.currentPassword) {
        payload.currentPassword = formData.currentPassword;
      }

      const res = await changePassword(payload);

      if (res.data?.success) {
        setSuccessMessage('Password updated successfully! Redirecting to your dashboard...');
        
        // Update user state immediately in AuthContext & localStorage
        const updatedUser = res.data.data?.user || { ...user, mustChangePassword: false };
        if (setAuthUser) {
          setAuthUser(updatedUser);
        }

        setTimeout(() => {
          handleRoleRedirect(updatedUser.role || user?.role || 'student');
        }, 1000);
      }
    } catch (err) {
      console.error('Failed to change password:', err);
      setErrorMessage(
        err.response?.data?.message || err.message || 'Failed to update password. Please check your credentials.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md mx-auto space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-md">
              <Building2 className="w-6 h-6" />
            </div>
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Hostel<span className="text-indigo-600">io</span>
            </span>
          </Link>
          <h1 className="text-xl font-bold text-slate-900">
            {isFirstTimeSetup ? 'Set Your Permanent Password' : 'Change Account Password'}
          </h1>
          <p className="text-xs text-slate-500">
            {isFirstTimeSetup
              ? 'First-time login: Please create a new secure password to activate your account.'
              : 'Update your account password to maintain security.'}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          {isFirstTimeSetup && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 flex items-start gap-2.5">
              <KeyRound className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Your account was provisioned with a temporary password. Choose a new password below to unlock your dashboard.
              </span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2.5 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMessage}</div>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-700 flex items-start gap-2.5 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{successMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Show Current Password field only for regular logged-in password changes */}
            {!isFirstTimeSetup && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    name="currentPassword"
                    required
                    placeholder="Enter your current password"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {isFirstTimeSetup ? 'New Password' : 'New Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  name="newPassword"
                  required
                  placeholder="Minimum 6 characters"
                  value={formData.newPassword}
                  onChange={handleChange}
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Confirm New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  placeholder="Re-enter new password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full"
              icon={<CheckCircle2 className="w-4 h-4" />}
            >
              {isFirstTimeSetup ? 'Activate Account & Open Dashboard' : 'Save New Password'}
            </Button>
          </form>

          <div className="pt-3 border-t border-slate-100 flex justify-center">
            {isFirstTimeSetup ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login', { replace: true });
                }}
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-600 transition-colors font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out of session</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleRoleRedirect(user?.role || 'student')}
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 transition-colors font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Dashboard</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
