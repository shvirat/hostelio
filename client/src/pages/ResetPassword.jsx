import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Lock, CheckCircle2, AlertCircle, Building2, LogIn, KeyRound, ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import { resetPassword } from '../services/api.js';

const ResetPassword = () => {
  const { token } = useParams();

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [errorMessage, setErrorMessage] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (formData.newPassword !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (formData.newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await resetPassword(token, formData.newPassword);
      if (res.data?.success) {
        setIsSuccess(true);
      }
    } catch (err) {
      console.error('Reset password error:', err);
      setErrorMessage(
        err.response?.data?.message || 'Password reset link is invalid or has expired. Please request a new one.'
      );
    } finally {
      setIsLoading(false);
    }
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
          {isSuccess ? 'Password Reset Successful' : 'Create New Password'}
        </h1>
        <p className="text-xs text-slate-500">
          {isSuccess
            ? 'Your account password has been updated securely.'
            : 'Enter your new credentials below to restore account access.'}
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium space-y-1">
              <div>{errorMessage}</div>
              <div>
                <Link to="/forgot-password" className="underline font-bold hover:text-rose-800">
                  Request a new recovery link
                </Link>
              </div>
            </div>
          </div>
        )}

        {isSuccess ? (
          <div className="space-y-4 text-center">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto border border-emerald-100">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-slate-900">Account Ready for Login</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your password has been changed successfully and any previous recovery tokens have been invalidated. You can now sign in with your new password.
              </p>
            </div>

            <div className="pt-2">
              <Link to="/login">
                <Button variant="primary" size="lg" fullWidth icon={<LogIn className="w-4 h-4" />}>
                  Proceed to Sign In
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">New Password</label>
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
              icon={<KeyRound className="w-4 h-4" />}
            >
              Reset Password
            </Button>

            <div className="pt-2 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Login</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
