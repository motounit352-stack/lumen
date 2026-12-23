import { NavLink } from 'react-router-dom';
import type { ModuleMeta } from '../../data/modules';

interface NavItemProps {
  item: ModuleMeta;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function NavItem({ item, collapsed = false, onNavigate }: NavItemProps) {
  const Icon = item.icon;
  const isSoon = item.priority !== 'P0';

  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      onClick={onNavigate}
      title={collapsed ? `${item.name}${isSoon ? ' (Coming Soon)' : ''}` : undefined}
      className={({ isActive }) =>
        `group relative flex h-10 items-center rounded-[10px] text-sm font-medium transition-colors duration-150 ${
          collapsed ? 'justify-center px-0' : 'gap-3 px-3'
        } ${
          isActive
            ? 'bg-[#EEF2FF] text-[#3525CD]'
            : 'text-[#464555] hover:bg-[#F3F2FA] hover:text-[#1B1B24]'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#3525CD]"
              aria-hidden="true"
            />
          )}
          <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {!collapsed && (
            <>
              <span className="truncate flex-1">{item.name}</span>
              {isSoon && (
                <span className="rounded-full bg-[#ECEAF5] px-1.5 py-0.5 text-[10px] font-medium text-[#464555]">
                  Soon
                </span>
              )}
            </>
          )}
        </>
      )}
    </NavLink>
  );
}
