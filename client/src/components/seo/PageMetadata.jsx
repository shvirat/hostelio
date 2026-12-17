import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const publicPages = {
  '/': {
    title: 'Hostelio | University Hostel Booking & Management',
    description:
      "Explore campus hostels, check room allocation policies, and manage student housing with Hostelio's university hostel booking platform.",
  },
  '/how-it-works': {
    title: 'How Hostel Booking Works | Hostelio',
    description:
      'See how students register, find eligible campus housing, request a room, and receive a verified hostel allocation pass with Hostelio.',
  },
  '/hostels': {
    title: 'Campus Hostels & Residential Halls | Hostelio',
    description:
      'Browse campus residential halls, room capacity, amenities, and current vacancies in the Hostelio public hostel directory.',
  },
  '/about': {
    title: 'About Hostelio | Campus Housing Management',
    description:
      'Learn how Hostelio supports transparent university hostel allocation, student housing operations, and residence administration.',
  },
  '/contact': {
    title: 'Contact Hostel Administration | Hostelio',
    description:
      'Find hostel administration contact information and send an inquiry about campus housing, room eligibility, fees, or portal access.',
  },
};

const privatePageTitles = {
  '/login': 'Sign In | Hostelio',
  '/register': 'Student Registration | Hostelio',
  '/forgot-password': 'Reset Password | Hostelio',
  '/change-password': 'Change Password | Hostelio',
};

const setMetaContent = (attribute, key, content) => {
  const selector = `meta[${attribute}="${key}"]`;
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
};

const PageMetadata = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    const publicPage = publicPages[normalizedPath];
    const isPrivate =
      Object.prototype.hasOwnProperty.call(privatePageTitles, normalizedPath) ||
      normalizedPath.startsWith('/reset-password/') ||
      /^\/(admin|student|warden)(\/|$)/.test(normalizedPath);
    const pageTitle =
      publicPage?.title ||
      privatePageTitles[normalizedPath] ||
      (normalizedPath.startsWith('/reset-password/') ? 'Reset Password | Hostelio' : null) ||
      (isPrivate ? 'Hostelio Account' : 'Page Not Found | Hostelio');
    const description =
      publicPage?.description ||
      'Hostelio is a university hostel booking and campus housing management platform.';
    const robots = publicPage ? 'index, follow' : 'noindex, nofollow';

    document.title = pageTitle;
    setMetaContent('name', 'description', description);
    setMetaContent('name', 'robots', robots);
    setMetaContent('property', 'og:title', pageTitle);
    setMetaContent('property', 'og:description', description);

    const siteUrl = import.meta.env.VITE_SITE_URL;
    const canonical = publicPage && siteUrl
      ? new URL(normalizedPath, `${siteUrl.replace(/\/+$/, '')}/`).href
      : null;
    let canonicalElement = document.head.querySelector('link[rel="canonical"]');
    if (canonical) {
      if (!canonicalElement) {
        canonicalElement = document.createElement('link');
        canonicalElement.rel = 'canonical';
        document.head.appendChild(canonicalElement);
      }
      canonicalElement.href = canonical;
    } else {
      canonicalElement?.remove();
    }

    const ogUrl = document.head.querySelector('meta[property="og:url"]');
    if (canonical) {
      setMetaContent('property', 'og:url', canonical);
    } else {
      ogUrl?.remove();
    }
  }, [pathname]);

  return null;
};

export default PageMetadata;
