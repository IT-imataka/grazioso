import { Home, Users, Settings, LogOut } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const AdminLayout = () => {
  const location = useLocation();
  // パス判定用
  const isActive = (path: string) => location.pathname === path;
	const { handleLogout } = useAuth();

  return (
    <>
		<Outlet/>
      {/* ================================================================
           MOBILE VIEW (lg:hidden) - ボトムナビゲーション
          ※ 既存のデザインパーツを再利用して横並びに配置
      ================================================================ */}
      <div className="lg:hidden absolute bottom-1 left-1/2 -translate-x-1/2 w-[90%] max-w-md z-50">
        <div className="flex justify-around items-center bg-white shadow-[0_8px_30px_rgba(0,0,0,0.12)] border-none rounded-full px-4 py-3 shadow-2xl">

          <Link to="/dashboard" className={`p-2 active:scale-95 transition-transform flex flex-col items-center
             ${isActive('/dashboard') ? 'text-[#2A1D17] -translate-y' : 'text-[#D5BA7A] active:scale-95'}`}>
            <div className={`p-2 rounded-lg transition-all duration-300 ${isActive('/dashboard') ? 'bg-[#EAD8C3]/20' : ''}`}>
              <Home size={24} />
            </div>
          </Link>

          <button className="p-2 text-slate-300 hover:text-white active:scale-95 transition-transform flex flex-col items-center">
            <div className="text-[#D5BA7A] p-2 rounded-lg">
              <Users size={24} />
            </div>
          </button>

          {/* 中央に強調表示するボタン（例えば新規作成など）があればここに配置できますが、今回はフラットに並べます */}
          {/* <button className="p-2 text-slate-300 hover:text-white active:scale-95 transition-transform flex flex-col items-center">
            <div className="text-[#D5BA7A] p-2 rounded-lg">
              <Folder size={24} />
            </div>
          </button> */}

          <Link to="/settings" className={`p-2 active:scale-95 transition-transform flex flex-col items-center 
            ${isActive('/settings') ? 'text-[#2A1D17] -translate-y' : 'text-[#D5BA7A] active:scale-95'}`}>
            <div className={`p-2 rounded-lg transition-all duration-300 ${isActive('/settings') ? 'bg-[#EAD8C3]/20' : ''} `}>
              <Settings size={24} />
            </div>
          </Link>

					<button className={`w-12 h-12 rounded-lg active:scale-95 transition-colors flex items-center justify-center text-[#D5BA7A] hover:text-white cursor-pointer shadow-inner
						`}>
						<LogOut size={24} onClick={handleLogout}/>
					</button>

        </div >
      </div >
    </>
  )
};
export default AdminLayout;