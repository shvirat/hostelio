import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-3.5">
              <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xs">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-slate-900">
                Hostel<span className="text-indigo-600">io</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
              Modern hostel room booking and management system built for educational institutions and campus communities.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              {['Home', 'Hostels', 'About'].map((item) => (
                <li key={item}>
                  <Link
                    to={item === 'Home' ? '/' : `/${item.toLowerCase()}`}
                    className="text-slate-600 hover:text-indigo-600 transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Portals</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Student Portal', path: '/student/dashboard' },
                { label: 'Admin Dashboard', path: '/admin/dashboard' },
                { label: 'Sign In', path: '/login' },
                { label: 'Register', path: '/register' },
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

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>hostel@university.edu</li>
              <li>+91 (800) 123-4567</li>
              <li>University Campus, Building 4</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Hostelio. All rights reserved.</p>
          <p>College Level MERN Stack Project</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
