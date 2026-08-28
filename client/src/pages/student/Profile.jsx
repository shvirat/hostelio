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
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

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
    <div className="space-y-6 w-full max-w-4xl mx-auto">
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
            Manage your personal information, contact numbers, and degree branch.
          </p>
        </div>

        <div className="flex items-center gap-2">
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

      {/* Main Grid: Info + Edit Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Account Details (Read-only) */}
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
              <span className="text-slate-500 font-medium">Gender (Residence Policy)</span>
              <span className="text-slate-900 font-bold capitalize">{user?.gender || 'male'}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Student Roll No</span>
              <span className="text-slate-900 font-bold">{user?.studentId || '—'}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Account Role</span>
              <span className="text-slate-900 font-semibold uppercase">{user?.role || 'student'}</span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-500 font-medium">Hostel Assignment</span>
              <span className="text-rose-600 font-semibold">
                {user?.allocatedRoom ? 'Assigned' : 'Unallocated'}
              </span>
            </div>
          </div>
        </Card>

        {/* Right Column: Editable Profile Form */}
        <Card padding="lg" className="lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900 mb-1">Personal & Academic Details</h2>
          <p className="text-xs text-slate-500 mb-6">
            Keep your contact details up to date for official hostel communication.
          </p>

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
                label="Email Address (Immutable)"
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
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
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

            <div className="pt-4 flex justify-end">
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
      </div>
    </div>
  );
};

export default StudentProfile;
