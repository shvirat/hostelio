import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Building2, CheckCircle2, AlertCircle, Inbox } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import { forgotPassword } from '../services/api.js';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      await forgotPassword(email);
      // Always show standard success confirmation to prevent email enumeration
      setIsSubmitted(true);
    } catch (err) {
      console.error('Forgot password request error:', err);
      // For network errors or timeouts, display error, otherwise display success
      if (err.response?.data?.message && !err.response?.data?.message.toLowerCase().includes('exist')) {
        setErrorMessage(err.response.data.message);
      } else {
        setIsSubmitted(true);
      }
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
          {isSubmitted ? 'Check Your Email' : 'Reset Account Password'}
        </h1>
        <p className="text-xs text-slate-500">
          {isSubmitted
            ? 'We have dispatched password recovery instructions to your registered email address.'
            : 'Enter your registered email address to receive secure recovery instructions.'}
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{errorMessage}</div>
          </div>
        )}

        {isSubmitted ? (
          <div className="space-y-4 text-center">
            <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mx-auto border border-indigo-100 shadow-xs">
              <Inbox className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">Check Your Email</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                If an account with <strong>{email}</strong> exists, password reset instructions and a single-use secure link have been sent.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-left text-[11px] text-slate-600 space-y-1">
              <p className="font-semibold text-slate-700">Didn't receive the email?</p>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-500">
                <li>Check your spam, junk, or promotions folders.</li>
                <li>Verify you entered the correct registered address.</li>
                <li>Wait a couple of minutes for network delivery.</li>
              </ul>
            </div>

            <div className="pt-2">
              <Link to="/login">
                <Button variant="primary" size="md" fullWidth icon={<ArrowLeft className="w-4 h-4" />}>
                  Return to Sign In
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Registered Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="e.g. virat.sharma@rkgit.edu.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
            >
              Send Reset Instructions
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

export default ForgotPassword;
