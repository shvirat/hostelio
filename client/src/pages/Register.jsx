import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  Phone,
  BookOpen,
  Hash,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Users,
  Clock,
  ShieldCheck,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import PasswordInput from '../components/ui/PasswordInput.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    gender: 'male',
    studentId: '',
    phone: '',
    course: '',
    year: '1st Year',
    password: '',
    confirmPassword: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [registeredStudent, setRegisteredStudent] = useState(null);

  const { register } = useAuth();

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.gender) {
      setErrorMessage('Please select your gender.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);

    const yearNumberMap = {
      '1st Year': 1,
      '2nd Year': 2,
      '3rd Year': 3,
      '4th Year': 4,
    };
    const academicYearNum = yearNumberMap[formData.year] || 1;

    try {
      const res = await register({
        name: formData.name,
        email: formData.email,
        gender: formData.gender,
        studentId: formData.studentId,
        phone: formData.phone,
        course: formData.course,
        academicYear: academicYearNum,
        year: formData.year,
        password: formData.password,
      });

      setRegisteredStudent(res.data?.user || {
        name: formData.name,
        studentId: formData.studentId,
        email: formData.email,
        course: formData.course,
        year: formData.year,
        gender: formData.gender,
      });
    } catch (err) {
      console.error('Registration error:', err);
      setErrorMessage(
        err.response?.data?.message || err.message || 'Registration failed. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card padding="lg" className="w-full shadow-lg border-slate-200">
      {registeredStudent ? (
        /* Registration Submitted — Pending Approval Screen */
        <div className="space-y-6 text-center py-4">
          <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center mx-auto border border-amber-200/80 shadow-xs">
            <Clock className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
              <span>Verification Pending</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Registration Submitted Successfully
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Your student account has been registered and is currently awaiting verification by the college administration.
            </p>
          </div>

          {/* Student Application Summary Card */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-left text-xs space-y-2.5 max-w-md mx-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
              <span className="text-slate-500 font-semibold">Applicant Name</span>
              <span className="font-bold text-slate-900">{registeredStudent.name}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
              <span className="text-slate-500 font-semibold">Student ID / Roll #</span>
              <span className="font-bold text-slate-900">{registeredStudent.studentId}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
              <span className="text-slate-500 font-semibold">Academic Cohort</span>
              <span className="font-bold text-slate-900">
                {registeredStudent.year} • {registeredStudent.course || 'Undergraduate'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-semibold">College Email</span>
              <span className="font-bold text-slate-900">{registeredStudent.email}</span>
            </div>
          </div>

          <div className="p-3.5 bg-indigo-50/60 border border-indigo-100 rounded-xl text-left text-xs text-indigo-900 flex items-start gap-2.5 max-w-md mx-auto">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              You will be able to access room selection and hostel booking as soon as the college administration verifies your enrollment.
            </p>
          </div>

          <div className="pt-2">
            <Link to="/login" className="block w-full">
              <Button variant="primary" fullWidth size="md" icon={<LogIn className="w-4 h-4" />}>
                Proceed to Login
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        /* Registration Form */
        <div>
          <div className="text-center mb-6 space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create Student Account</h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Your account will be reviewed by the college administration before hostel booking access is granted.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Registration Error</p>
                <p className="text-[11px] text-rose-600 mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              name="name"
              placeholder="e.g. Virat Sharma"
              value={formData.name}
              onChange={(e) => updateField('name', e.target.value)}
              icon={<User className="w-4 h-4 text-slate-400" />}
              required
            />

            <Input
              label="College Email Address"
              type="email"
              name="email"
              placeholder="e.g. virat.sharma@rkgit.edu.in"
              value={formData.email}
              onChange={(e) => updateField('email', e.target.value)}
              icon={<Mail className="w-4 h-4 text-slate-400" />}
              required
            />

            {/* Gender Selection */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Gender <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${
                    formData.gender === 'male'
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700 font-bold shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    checked={formData.gender === 'male'}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className="sr-only"
                  />
                  <Users className="w-4 h-4" />
                  <span className="text-xs">Male (Boys Hostel)</span>
                </label>

                <label
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${
                    formData.gender === 'female'
                      ? 'bg-rose-50 border-rose-600 text-rose-700 font-bold shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={formData.gender === 'female'}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className="sr-only"
                  />
                  <Users className="w-4 h-4" />
                  <span className="text-xs">Female (Girls Hostel)</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Student ID / Roll Number"
                type="text"
                name="studentId"
                placeholder="e.g. 2400330100X"
                value={formData.studentId}
                onChange={(e) => updateField('studentId', e.target.value)}
                icon={<Hash className="w-4 h-4 text-slate-400" />}
                required
              />

              <Input
                label="Phone Number"
                type="tel"
                name="phone"
                placeholder="e.g. 9876543210"
                value={formData.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                icon={<Phone className="w-4 h-4 text-slate-400" />}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Course / Branch"
                type="text"
                name="course"
                placeholder="e.g. B.Tech CSE"
                value={formData.course}
                onChange={(e) => updateField('course', e.target.value)}
                icon={<BookOpen className="w-4 h-4 text-slate-400" />}
              />

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Academic Year <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={formData.year}
                    onChange={(e) => updateField('year', e.target.value)}
                    className="w-full h-10 pl-9 pr-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:border-indigo-600 outline-hidden"
                    required
                  >
                    <option value="1st Year">1st Year (Freshman)</option>
                    <option value="2nd Year">2nd Year (Sophomore)</option>
                    <option value="3rd Year">3rd Year (Junior)</option>
                    <option value="4th Year">4th Year (Senior)</option>
                  </select>
                </div>
              </div>
            </div>

            <PasswordInput
              label="Password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => updateField('password', e.target.value)}
              icon={<Lock className="w-4 h-4 text-slate-400" />}
              required
            />

            <PasswordInput
              label="Confirm Password"
              name="confirmPassword"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              icon={<Lock className="w-4 h-4 text-slate-400" />}
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="md"
                isLoading={isLoading}
                icon={<UserPlus className="w-4 h-4" />}
              >
                Submit Student Registration
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      )}
    </Card>
  );
};

export default Register;
