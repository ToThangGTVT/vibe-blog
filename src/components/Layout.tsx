import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';

export default function Layout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#1a1a1a] font-sans flex flex-col">
      <header className="h-20 border-b border-gray-100 flex items-center justify-between px-10">
        <Link to="/" className="text-xl font-semibold tracking-tight uppercase text-[#1a1a1a]">
          Workspace.Blog
        </Link>

        <nav className="flex items-center gap-4">
        </nav>
      </header>

      <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full">
        <Outlet />
      </main>
      
      <footer className="h-12 border-t border-gray-100 px-10 flex items-center justify-between w-full max-w-5xl mx-auto">
        <span className="text-[10px] text-gray-300 uppercase tracking-widest">© 2023 Workspace.Blog Studio</span>
        <div className="flex gap-6">
          <span className="text-[10px] text-gray-400">API Status: Stable</span>
        </div>
      </footer>
    </div>
  );
}
