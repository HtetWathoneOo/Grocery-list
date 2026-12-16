import { LogOut, Plus } from 'lucide-react';
import { FamilyMember, NavSection } from '../types/grocery';

interface TopBarProps {
  activeSection: NavSection;
  isDetailView: boolean;
  currentMember: FamilyMember;
  onNavigate: (section: NavSection) => void;
  onCreateNewList: () => void;
  onSignOut: () => void;
}

export function TopBar({
  activeSection,
  isDetailView,
  currentMember,
  onNavigate,
  onCreateNewList,
  onSignOut,
}: TopBarProps) {
  const navItems: { id: NavSection; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'active', label: 'Active Lists' },
    { id: 'history', label: 'History' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E9E4] bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="font-display shrink-0 whitespace-nowrap text-left text-lg font-bold tracking-tight text-[#1A241E] transition-colors hover:text-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16A34A] sm:text-xl"
        >
          My Grocery List
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          {navItems.map((item) => {
            const isActive = !isDetailView && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16A34A] ${
                  isActive
                    ? 'font-semibold text-[#15803D]'
                    : 'text-[#526058] hover:text-[#1A241E]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-[19px] left-0 h-0.5 rounded-full bg-[#16A34A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Family member sign-out & Create New List */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onSignOut}
            title={`Signed in as ${currentMember.displayName} (${currentMember.email}). Click to sign out.`}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E2E6E1] bg-white px-2.5 py-2 text-xs font-medium text-[#526058] transition-colors hover:bg-[#F3F5F2] hover:text-[#1A241E] focus-visible:outline-2 focus-visible:outline-[#16A34A] sm:px-3"
          >
            <span className="max-w-[90px] truncate sm:max-w-[120px]">
              {currentMember.displayName}
            </span>
            <LogOut className="h-3.5 w-3.5 shrink-0 text-[#64746B]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onCreateNewList}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#16A34A] px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-[#16A34A]/15 transition-all duration-150 hover:bg-[#15803D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] sm:px-4"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Create New List</span>
            <span className="sm:hidden">New List</span>
          </button>
        </div>
      </div>
    </header>
  );
}
