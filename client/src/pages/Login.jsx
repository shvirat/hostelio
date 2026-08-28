import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  LogIn,
  Sparkles,
  AlertCircle,
  Building2,
  ShieldCheck,
  User,
  Shield,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { changePassword } from '../services/api.js';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errorMessage, setErrorMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Forced password change state for admin-created accounts on first login
  const [mustChangePasswordState, setMustChangePasswordState] = useState(false);
  const [newPasswordData, setNewPasswordData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRoleRedirect = (role) => {
    if (from && from.startsWith(`/${role}`)) {
      navigate(from, { replace: true });
      return;
    }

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
    setIsLoading(true);

    try {
      const user = await login(formData.email, formData.password);
      if (user.mustChangePassword) {
        setLoggedInUser(user);
        setMustChangePasswordState(true);
      } else {
        handleRoleRedirect(user.role);
      }
    } catch (err) {
      console.error('Login error:', err);
      setErrorMessage(
        err.response?.data?.message || err.message || 'Invalid email or password. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleForcedPasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (newPasswordData.newPassword !== newPasswordData.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (newPasswordData.newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword({
        currentPassword: formData.password,
        newPassword: newPasswordData.newPassword,
      });

      handleRoleRedirect(loggedInUser.role);
    } catch (err) {
      console.error('Password change error:', err);
      setErrorMessage(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setFormData({
        email: 'admin@hostelio.edu',
        password: 'Admin@1234',
      });
    } else if (role === 'warden') {
      setFormData({
        email: 'warden@hostelio.edu',
        password: 'Warden@1234',
      });
    } else {
      setFormData({
        email: 'rahul.sharma@hostelio.edu',
        password: 'Student@1234',
      });
    }
    setErrorMessage(null);
  };

  return (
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
          {mustChangePasswordState ? 'Set New Permanent Password' : 'Sign in to your account'}
        </h1>
        <p className="text-xs text-slate-500">
          {mustChangePasswordState
            ? 'First-time login: Please choose a secure password to replace your temporary credentials'
            : 'Enter your institutional credentials to access your portal'}
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{errorMessage}</div>
          </div>
        )}

        {mustChangePasswordState ? (
          /* Forced Password Change Form */
          <form onSubmit={handleForcedPasswordSubmit} className="space-y-4">
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 flex items-start gap-2">
              <KeyRound className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>You are using a temporary administrator-assigned password. Please update it to proceed.</span>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPasswordData.newPassword}
                  onChange={(e) =>
                    setNewPasswordData({ ...newPasswordData, newPassword: e.target.value })
                  }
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
                  required
                  placeholder="••••••••"
                  value={newPasswordData.confirmPassword}
                  onChange={(e) =>
                    setNewPasswordData({ ...newPasswordData, confirmPassword: e.target.value })
                  }
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isChangingPassword}
              className="w-full"
              icon={<CheckCircle2 className="w-4 h-4" />}
            >
              Save Password & Open Workspace
            </Button>
          </form>
        ) : (
          /* Standard Login Form */
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="name@hostelio.edu"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] text-indigo-600 hover:text-indigo-700 cursor-pointer font-medium"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="••••••••"
                  value={formData.password}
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
              icon={<LogIn className="w-4 h-4" />}
            >
              Sign In
            </Button>
          </form>
        )}
      </div>

      {/* Footer Register Link */}
      {!mustChangePasswordState && (
        <div className="text-center text-xs text-slate-500">
          New student at Hostelio?{' '}
          <Link to="/register" className="font-bold text-indigo-600 hover:text-indigo-700 underline">
            Create student account
          </Link>
        </div>
      )}
    </div>
  );
};

export default Login;
