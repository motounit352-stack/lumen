import { Link } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LUMEN_MODULES, NAV_GROUPS } from '../../data/modules';
import { NavItem } from './NavItem';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({
  collapsed,
  onToggleCollapse,
  isMobile,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  isMobile: boolean;
  onCloseMobile?: () => void;
}) {
  const { user, profile } = useAuth();
  const displayName = user ? user.displayName : 'Guest Preview';
  const initials = user
    ? user.displayName
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'GP';
  const subtitle = user
    ? `${profile?.gradeOrCourse || profile?.boardOrCurriculum || 'Student'}`
    : 'Sign in for profile';

  return (
    <div className="flex h-full flex-col bg-white border-r border-[#C7C4D8]/80">
      {/* Brand Header */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-[#E4E1EE] ${
          collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 min-w-0"
          aria-label="Lumen AI Dashboard"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-linear-to-br from-[#3525CD] to-[#712AE2] text-white shadow-xs">
            <Sparkles className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="font-heading text-sm font-semibold leading-tight text-[#1B1B24] truncate">
                Lumen AI
              </p>
              <p className="text-[11px] text-[#464555] truncate">Learning Companion</p>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[#464555] hover:bg-[#F3F2FA] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          !collapsed &&
          onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#464555] hover:bg-[#F3F2FA] hover:text-[#1B1B24] cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed on desktop */}
      {!isMobile && collapsed && onToggleCollapse && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#464555] hover:bg-[#F3F2FA] hover:text-[#1B1B24] cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Scrollable 5-Group Navigation */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {NAV_GROUPS.map((group, groupIndex) => {
          const items = LUMEN_MODULES.filter((mod) => mod.group === group);
          return (
            <div key={group}>
              {!collapsed || isMobile ? (
                <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#464555]">
                  {group}
                </p>
              ) : (
                groupIndex > 0 && <div className="my-2 border-t border-[#E4E1EE]" />
              )}
              <ul className="space-y-0.5">
                {items.map((item) => (
                  <li key={item.id}>
                    <NavItem
                      item={item}
                      collapsed={collapsed && !isMobile}
                      onNavigate={onCloseMobile}
                    />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Pinned Student Profile Footer */}
      <div className="shrink-0 border-t border-[#E4E1EE] p-3">
        <Link
          to={user ? '/student-profile' : '/login'}
          onClick={onCloseMobile}
          title={collapsed && !isMobile ? `${displayName}` : undefined}
          className={`flex items-center rounded-[10px] p-2 transition-colors hover:bg-[#F3F2FA] ${
            collapsed && !isMobile ? 'justify-center' : 'gap-3'
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-semibold text-[#3525CD]">
            {initials}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[#1B1B24]">{displayName}</p>
              <p className="truncate text-xs text-[#464555]">{subtitle}</p>
            </div>
          )}
        </Link>
      </div>
    </div>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out h-screen sticky top-0 z-30 ${
          collapsed ? 'w-[72px]' : 'w-[256px]'
        }`}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          isMobile={false}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-[#1B1B24]/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-[280px] max-w-[85vw] shadow-[0_12px_28px_rgba(27,27,36,0.16)]">
            <SidebarContent
              collapsed={false}
              isMobile={true}
              onCloseMobile={onCloseMobile}
            />
          </aside>
        </div>
      )}
    </>
  );
}
