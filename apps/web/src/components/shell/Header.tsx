import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Globe,
  LogOut,
  Menu,
  Search,
  Settings,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LUMEN_MODULES, getModuleByPath } from '../../data/modules';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Dropdown } from '../ui/Dropdown';
import { Input } from '../ui/Input';

interface HeaderProps {
  onOpenMobileNav: () => void;
}

export function Header({ onOpenMobileNav }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, logout } = useAuth();
  const currentModule = getModuleByPath(location.pathname);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const filteredModules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return LUMEN_MODULES;
    return LUMEN_MODULES.filter(
      (mod) =>
        mod.name.toLowerCase().includes(query) ||
        mod.group.toLowerCase().includes(query) ||
        mod.tagline.toLowerCase().includes(query),
    );
  }, [searchQuery]);

  const initials = user
    ? user.displayName
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'GP';

  const activeLanguage = profile?.preferredLanguage
    ? profile.preferredLanguage.charAt(0).toUpperCase() + profile.preferredLanguage.slice(1)
    : 'English';

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#C7C4D8]/80 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden shrink-0"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="min-w-0">
            {currentModule ? (
              <div className="flex items-center gap-1.5 text-xs text-[#464555]">
                <span className="hidden sm:inline">{currentModule.group}</span>
                <ChevronRight className="hidden sm:inline h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-heading text-sm font-semibold text-[#1B1B24] truncate">
                  {currentModule.name}
                </span>
              </div>
            ) : (
              <span className="font-heading text-sm font-semibold text-[#1B1B24]">Lumen AI</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search modules and tools"
            className="flex h-9 items-center gap-2 rounded-[10px] border border-[#C7C4D8] bg-[#F8F8FC] px-3 text-sm text-[#464555] transition-colors hover:border-[#4F46E5] hover:text-[#1B1B24] cursor-pointer"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline">Jump to module...</span>
            <kbd className="hidden lg:inline rounded bg-white px-1.5 py-0.5 font-mono-lumen text-[11px] text-[#464555] border border-[#E4E1EE]">
              Ctrl+K
            </kbd>
          </button>

          <Badge tone="primary" icon={<Globe className="h-3.5 w-3.5" />} className="hidden sm:inline-flex">
            {activeLanguage}
          </Badge>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setNotifOpen(true)}
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell className="h-4.5 w-4.5" />
          </Button>

          {user ? (
            <Dropdown
              ariaLabel="Account menu"
              trigger={
                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-semibold text-[#3525CD] ring-1 ring-[#C7C4D8]/60 hover:bg-[#E3E0F4] cursor-pointer"
                  aria-label="Open profile menu"
                >
                  {initials}
                </button>
              }
              options={[
                {
                  id: 'profile',
                  label: 'Student Profile',
                  icon: <UserCircle className="h-4 w-4" />,
                  onSelect: () => navigate('/student-profile'),
                },
                {
                  id: 'settings',
                  label: 'Settings',
                  icon: <Settings className="h-4 w-4" />,
                  onSelect: () => navigate('/settings'),
                },
                {
                  id: 'logout',
                  label: 'Sign out',
                  icon: <LogOut className="h-4 w-4" />,
                  onSelect: () => setLogoutOpen(true),
                },
              ]}
            />
          ) : (
            <div className="flex items-center gap-1.5">
              <Link to="/login">
                <Button variant="secondary" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to="/signup" className="hidden sm:inline-block">
                <Button size="sm">Sign up</Button>
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Quick Module Jump Dialog */}
      <Dialog
        open={searchOpen}
        onClose={() => {
          setSearchOpen(false);
          setSearchQuery('');
        }}
        title="Jump to a Lumen AI module"
        description="Search across all 23 planned learning, visual, exam, productivity, and account destinations."
      >
        <Input
          autoFocus
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Type module name (e.g., Doubt Box, Mind Map, Mock Exams)..."
          leadingIcon={<Search className="h-4 w-4" />}
          aria-label="Filter modules"
        />
        <div className="mt-3 max-h-72 overflow-y-auto divide-y divide-[#E4E1EE] rounded-[12px] border border-[#E4E1EE]">
          {filteredModules.length === 0 ? (
            <p className="p-4 text-center text-sm text-[#464555]">
              No matching module found.
            </p>
          ) : (
            filteredModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    navigate(mod.path);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[#F3F2FA] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="h-4 w-4 shrink-0 text-[#3525CD]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1B1B24] truncate">{mod.name}</p>
                      <p className="text-xs text-[#464555] truncate">{mod.group}</p>
                    </div>
                  </div>
                  <Badge tone={mod.priority === 'P0' ? 'primary' : 'neutral'}>
                    {mod.priority}
                  </Badge>
                </button>
              );
            })
          )}
        </div>
      </Dialog>

      {/* Honest Notification Dialog */}
      <Dialog
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
        description="Lumen AI keeps notifications quiet and strictly opt-in."
        footer={
          <Button variant="secondary" onClick={() => setNotifOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="rounded-[12px] bg-[#F3F2FA] p-4 text-sm text-[#464555]">
          No notifications yet. Opt-in study planner reminders and revision alerts will be
          configurable in Settings once backend scheduling is implemented in later phases.
        </div>
      </Dialog>

      {/* Logout Confirmation Dialog */}
      <Dialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Sign out of Lumen AI?"
        description="You will be signed out of your current session on this browser."
        footer={
          <>
            <Button variant="secondary" onClick={() => setLogoutOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                setLogoutOpen(false);
                await logout();
                navigate('/login');
              }}
            >
              Sign out
            </Button>
          </>
        }
      >
        <p className="text-sm text-[#464555]">
          Your saved profile and study preferences remain safely stored in your account.
        </p>
      </Dialog>
    </>
  );
}
