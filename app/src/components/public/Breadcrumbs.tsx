import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const PAGE_NAMES: Record<string, string> = {
  '/about-symbols': 'About Symbols',
  '/services': 'Services',
  '/symbol-friendly': 'Symbol-Friendly',
  '/charities': 'Charities',
  '/training': 'Training',
  '/read': 'Resources',
  '/pricing': 'UK Pricing',
  '/easy-read-maker-uk': 'Easy Read Maker UK',
  '/visual-timetable-generator': 'Visual Timetable Generator',
  '/cqc-communication-boards': 'CQC Communication Boards',
  '/hospital-passport-template': 'Hospital Passport Template',
  '/SEND Symbol Boards-online-alternative': 'SEND & School Symbol Boards',
  '/resources': 'Resources',
  '/trust': 'Trust',
};

export const Breadcrumbs: React.FC = () => {
  const { pathname } = useLocation();

  if (pathname === '/') return null;

  const pageName =
    PAGE_NAMES[pathname] ??
    pathname
      .split('/')
      .filter(Boolean)
      .at(-1)
      ?.replace(/-/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase()) ??
    'Page';

  return (
    <nav aria-label="Breadcrumb" className="bg-[#F7F7F5] px-6 py-3">
      <ol className="mx-auto flex min-h-12 max-w-7xl items-center gap-2 text-sm text-slate-500">
        <li>
          <Link to="/" className="inline-flex min-h-12 items-center rounded-sm hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700">
            Home
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-4 w-4" />
        </li>
        <li aria-current="page" className="font-medium text-slate-700">
          {pageName}
        </li>
      </ol>
    </nav>
  );
};
