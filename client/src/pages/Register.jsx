import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, BookOpen, Hash, UserPlus, AlertCircle, Calendar, Users } from 'lucide-react';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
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

  const { register } = useAuth();
  const navigate = useNavigate();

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
      await register({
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

      navigate('/student/dashboard', { replace: true });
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
      <div className="text-center mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create Student Account</h1>
        <p className="text-sm text-slate-500 mt-1">Register to book and manage hostel rooms</p>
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
          placeholder="e.g. Rahul Sharma"
          icon={<User className="w-4 h-4" />}
          value={formData.name}
          onChange={(e) => updateField('name', e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Email Address"
            type="email"
            placeholder="student@university.edu"
            icon={<Mail className="w-4 h-4" />}
            value={formData.email}
            onChange={(e) => updateField('email', e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Gender (Required for Hostel Eligibility)</label>
            <select
              value={formData.gender}
              onChange={(e) => updateField('gender', e.target.value)}
              required
              className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
            >
              <option value="male">Male (Eligible for Boys Hostels)</option>
              <option value="female">Female (Eligible for Girls Hostels)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Student Roll No / ID"
            placeholder="e.g. 22BCE1042"
            icon={<Hash className="w-4 h-4" />}
            value={formData.studentId}
            onChange={(e) => updateField('studentId', e.target.value)}
            required
          />
          <Input
            label="Contact Number"
            type="tel"
            placeholder="+91 98765 43210"
            icon={<Phone className="w-4 h-4" />}
            value={formData.phone}
            onChange={(e) => updateField('phone', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Degree / Branch"
            placeholder="e.g. B.Tech CSE"
            icon={<BookOpen className="w-4 h-4" />}
            value={formData.course}
            onChange={(e) => updateField('course', e.target.value)}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Academic Year</label>
            <div className="relative">
              <select
                value={formData.year}
                onChange={(e) => updateField('year', e.target.value)}
                className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            icon={<Lock className="w-4 h-4" />}
            value={formData.password}
            onChange={(e) => updateField('password', e.target.value)}
            required
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            icon={<Lock className="w-4 h-4" />}
            value={formData.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            required
          />
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isLoading}
            icon={<UserPlus className="w-4 h-4" />}
          >
            Create Account
          </Button>
        </div>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-100 text-center">
        <p className="text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-bold ml-1">
            Sign In here
          </Link>
        </p>
      </div>
    </Card>
  );
};

export default Register;
