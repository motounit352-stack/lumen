import { useEffect, useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ClipboardCheck,
  LayoutDashboard,
  Menu,
  MessageCircleQuestion,
  NotebookPen,
} from 'lucide-react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

const SIDEBAR_STORAGE_KEY = 'lumen_sidebar_collapsed';

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [collapsed]);

  return (
    <div className="min-h-screen bg-[#F8F8FC] text-[#1B1B24] flex flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-[10px] focus:bg-[#3525CD] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        <Header onOpenMobileNav={() => setMobileOpen(true)} />
        <main id="main-content" className="flex-1 min-w-0">
          {children}
        </main>
      </div>

      {/* Compact Mobile Bottom Navigation (Key P0 Destinations) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex h-16 items-center justify-around border-t border-[#C7C4D8] bg-white px-2 md:hidden"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
              isActive ? 'text-[#3525CD]' : 'text-[#464555]'
            }`
          }
        >
          <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/doubt-box"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
              isActive ? 'text-[#3525CD]' : 'text-[#464555]'
            }`
          }
        >
          <MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />
          <span>Doubts</span>
        </NavLink>
        <NavLink
          to="/smart-notes"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
              isActive ? 'text-[#3525CD]' : 'text-[#464555]'
            }`
          }
        >
          <NotebookPen className="h-5 w-5" aria-hidden="true" />
          <span>Notes</span>
        </NavLink>
        <NavLink
          to="/quiz-tests"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
              isActive ? 'text-[#3525CD]' : 'text-[#464555]'
            }`
          }
        >
          <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
          <span>Quiz</span>
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium text-[#464555] cursor-pointer"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
