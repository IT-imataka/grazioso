import { Home, Users, Folder, Settings, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Sidebar = () => {
  const location = useLocation();
  // パス判定用
  const isActive = (path: string) => location.pathname === path;
	const { handleLogout } = useAuth();

  return (
    <>
      {/* ================================================================
       PC VIEW (hidden lg:flex) - 
      ================================================================ */}
      {/* v0: w-24 bg-gradient-to-b ... */}
      <div className="hidden lg:flex w-full bg-gradient-to-b from-black-200/40 to-white-400/40 backdrop-blur-lg border-r border-white/10 flex-col items-center py-8 gap-8 h-full">
        <div className="w-12 h-12 rounded-lg bg-[url('/logo.png')] bg-contain bg-center bg-no-repeat shadow-lg shadow-blown-500/20 shrink-0">
        </div>

        <nav className="flex flex-col gap-6 flex-1 w-full items-center">
          <button className={`w-12 h-12 rounded-lg hover:bg-[#2A1D17] hover:scale-110 transition-colors flex items-center justify-center text-[#D5BA7A] hover:text-white cursor-pointer shadow-inner
          ${isActive('/dashboard') ? 'bg-[#2A1D17] text-[#D5BA7A]' : 'text-[#D5BA7A] hover:text-white active:scale-95'}`}>
            <Link to="/dashboard">
              <Home size={24} />
            </Link>
          </button>
          <button className={`w-12 h-12 rounded-lg hover:bg-[#2A1D17] hover:scale-110 transition-colors flex items-center justify-center text-[#D5BA7A] hover:text-white cursor-pointer shadow-inner
          `}>
            <Users size={24} />
          </button>
          <button className={`w-12 h-12 rounded-lg hover:bg-[#2A1D17] hover:scale-110 transition-colors flex items-center justify-center text-[#D5BA7A] hover:text-white cursor-pointer shadow-inner
          `}>
            <Folder size={24} />
          </button>
          <button className={`w-12 h-12 rounded-lg hover:bg-[#2A1D17] hover:scale-110 transition-colors flex items-center justify-center text-[#D5BA7A] hover:text-white cursor-pointer shadow-inner
          ${isActive('/settings') ? 'bg-[#2A1D17] text-[#D5BA7A]' : 'text-[#D5BA7A] hover:text-white active:scale-95'}`}>
            <Link to="/settings">
              <Settings size={24} />
            </Link>
          </button>
        </nav>

        <div className="mt-auto">
          <button className={`w-12 h-12 rounded-lg hover:bg-[#2A1D17] hover:scale-110 transition-colors flex items-center justify-center text-[#D5BA7A] hover:text-white cursor-pointer shadow-inner
            `}>
            <LogOut size={24} onClick={handleLogout}/>
          </button>
        </div>
      </div>
    </>
  )
};
export default Sidebar;