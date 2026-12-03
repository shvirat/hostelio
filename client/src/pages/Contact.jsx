import { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  Building2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';

const contactOffices = [
  {
    title: "Chief Warden's Office",
    dept: 'Residence Administration & Appeals',
    location: 'Administrative Block, Ground Floor, Room 102',
    email: 'chiefwarden@rkgit.edu.in',
    phone: '+91 (800) 123-4501',
    hours: 'Mon - Fri: 9:00 AM - 5:00 PM',
  },
  {
    title: 'Boys Hostel Helpdesk',
    dept: 'Aryabhata & Kalam Wings',
    location: 'Aryabhata Hall, Block A Reception',
    email: 'boyshostel@rkgit.edu.in',
    phone: '+91 (800) 123-4502',
    hours: 'Mon - Sat: 8:00 AM - 8:00 PM',
  },
  {
    title: 'Girls Hostel Helpdesk',
    dept: 'Gargi Hall of Residence',
    location: 'Gargi Hall, Central Caretaker Office',
    email: 'girlshostel@rkgit.edu.in',
    phone: '+91 (800) 123-4503',
    hours: 'Mon - Sat: 8:00 AM - 8:00 PM',
  },
  {
    title: 'Accounts & Fee Verification',
    dept: 'Receipt & Transaction Audits',
    location: 'Central Finance Wing, Counter 3',
    email: 'accounts.hostel@rkgit.edu.in',
    phone: '+91 (800) 123-4504',
    hours: 'Mon - Fri: 10:00 AM - 4:00 PM',
  },
  {
    title: '24/7 Campus Security & Control',
    dept: 'Emergency & Night Assistance',
    location: 'Main University Gate 1 Security Post',
    email: 'security@rkgit.edu.in',
    phone: '+91 (800) 123-4500',
    hours: 'Available 24 Hours / 7 Days',
  },
  {
    title: 'IT & Portal Support',
    dept: 'Account Access & Technical Inquiries',
    location: 'Computing Center, 2nd Floor',
    email: 'hostelsupport@rkgit.edu.in',
    phone: '+91 (800) 123-4505',
    hours: 'Mon - Fri: 9:30 AM - 5:30 PM',
  },
];

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    studentId: '',
    category: 'General Inquiry',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setErrorMessage(null);

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Hostelio Campus Inquiry: ${formData.category} - ${formData.name}`,
          from_name: 'Hostelio Support & Inquiries',
          name: formData.name,
          email: formData.email,
          student_id: formData.studentId || 'Not Provided',
          category: formData.category,
          message: formData.message,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsSubmitted(true);
        setFormData({
          name: '',
          email: '',
          studentId: '',
          category: 'General Inquiry',
          message: '',
        });
      } else {
        setErrorMessage(data.message || 'Failed to submit inquiry. Please try again or email us directly.');
      }
    } catch (err) {
      console.error('Web3Forms dispatch error:', err);
      setErrorMessage('Network connection error. Please verify your internet or contact the hostel office directly.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full overflow-x-hidden font-sans">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative bg-radial from-indigo-900/10 via-slate-50 to-slate-50 py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-indigo-700 border border-indigo-200/80 text-xs font-bold uppercase tracking-wider shadow-xs">
            <Mail className="w-3.5 h-3.5 text-indigo-600" />
            <span>Campus Support & Inquiries</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Contact Hostel Administration
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Reach out to our hostel wardens, administrative offices, accounts verification desk, or 24/7 campus security personnel.
          </p>
        </div>
      </section>

      {/* CONTACT DIRECTORY GRID */}
      <section className="py-14 sm:py-18 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Campus Residential Office Directory
            </h2>
            <p className="text-sm text-slate-500">
              Direct contact channels for specific departments and warden offices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contactOffices.map((office) => (
              <Card
                key={office.title}
                padding="lg"
                hover
                className="bg-slate-50/60 border-slate-200/80 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-wider block">
                      {office.dept}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{office.title}</h3>
                  </div>

                  <ul className="space-y-2 text-xs text-slate-600 pt-1 border-t border-slate-200/60">
                    <li className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                      <span>{office.location}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <a href={`mailto:${office.email}`} className="text-slate-700 hover:text-indigo-600 font-medium">
                        {office.email}
                      </a>
                    </li>
                    <li className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span className="font-semibold text-slate-800">{office.phone}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-slate-500">{office.hours}</span>
                    </li>
                  </ul>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* INQUIRY FORM & VISIT TIMINGS */}
      <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Send an Administrative Inquiry
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Have a question regarding room eligibility, fees, or special accommodation requirements?
              </p>
            </div>

            {isSubmitted ? (
              <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-emerald-900">Inquiry Received</h4>
                <p className="text-xs text-emerald-700 max-w-md mx-auto">
                  Thank you for reaching out. The hostel administrative office will review your inquiry and respond to your email within 1 business day.
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-2"
                >
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {errorMessage && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2.5 animate-in fade-in duration-200">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div className="flex-1 font-medium">{errorMessage}</div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Virat Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. virat.sharma@rkgit.edu.in"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Student Roll / Application # (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. 2400330100XXX"
                      value={formData.studentId}
                      onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                      className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">Inquiry Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full h-10 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                    >
                      <option value="General Inquiry">General Accommodation Inquiry</option>
                      <option value="Fee & Payment">Fee & Transaction Verification</option>
                      <option value="Eligibility & Batch">Eligibility & Academic Batch Rules</option>
                      <option value="Special Accommodation">Special Medical Accommodation</option>
                      <option value="Technical Issue">Portal / Login Technical Issue</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Message / Inquiry Details</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your inquiry clearly with relevant details..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all resize-none"
                  />
                </div>

                <div className="pt-2 text-right">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isSending}
                    icon={<Send className="w-4 h-4" />}
                  >
                    Submit Inquiry
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
