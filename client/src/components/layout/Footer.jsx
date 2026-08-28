import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin, ShieldCheck, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-1 space-y-3.5">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xs">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-slate-900 tracking-tight">
                Hostel<span className="text-indigo-600">io</span>
              </span>
            </Link>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Official campus residential allocation and hostel management system for students, wardens, and university administration.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[11px] font-semibold text-indigo-700 bg-indigo-50/70 p-2 rounded-xl border border-indigo-100/80 max-w-xs">
              <ShieldCheck className="w-4 h-4 shrink-0 text-indigo-600" />
              <span>Campus Bylaws & Residence Policy Compliant</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-xs font-medium">
              {[
                { label: 'Home', path: '/' },
                { label: 'How It Works', path: '/how-it-works' },
                { label: 'Hostels Directory', path: '/hostels' },
                { label: 'About Hostelio', path: '/about' },
                { label: 'Contact Administration', path: '/contact' },
              ].map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-1.5"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Access & Sign In */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Access Portals</h4>
            <ul className="space-y-2.5 text-xs font-medium">
              {[
                { label: 'Student Portal Login', path: '/login' },
                { label: 'Student Registration', path: '/register' },
                { label: 'Hostel Warden Sign In', path: '/login' },
                { label: 'College Admin Sign In', path: '/login' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.path}
                    className="text-slate-600 hover:text-indigo-600 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Hostel Office</h4>
            <ul className="space-y-2.5 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                <span>Central Campus Residence Block, Building 4</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>hostel-office@university.edu</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>+91 (800) 123-4567</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Hostelio Campus Management. All rights reserved.</p>
          <p className="flex items-center gap-1">
            <span>Built for University Campus Excellence</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
