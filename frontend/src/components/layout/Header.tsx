import { Bell, Menu, Search } from "lucide-react";

interface HeaderProps {
  onMenu: () => void;
}

export default function Header({ onMenu }: HeaderProps) {
  return (
    <header className="flex items-center gap-3 px-4 py-4 sm:px-8">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="rounded-lg p-2 text-slate-600 hover:bg-white lg:hidden"
      >
        <Menu size={20} />
      </button>

      <div className="relative w-full max-w-md">
        <label htmlFor="global-search" className="sr-only">
          Search employees and requests
        </label>
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          id="global-search"
          type="search"
          placeholder="Search employees, requests..."
          className="w-full rounded-xl border border-slate-200/70 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder:text-slate-400"
        />
      </div>

      <button
        type="button"
        aria-label="Notifications, 2 unread"
        className="relative ml-auto rounded-xl p-2.5 text-slate-600 hover:bg-white"
      >
        <Bell size={20} />
        <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-semibold text-white">
          2
        </span>
      </button>
    </header>
  );
}
