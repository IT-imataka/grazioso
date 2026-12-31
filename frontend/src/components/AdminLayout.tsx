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
        <div className="flex justify-around  items-center backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-white/50 rounded-full px-4 h-16 shadow-2xl">

          <Link to="/dashboard" className={`active:scale-95 transition-transform flex flex-col items-center
             ${isActive('/dashboard') ? 'text-[#D5BA7A] -translate-y' : 'text-[#8B6B3D] active:scale-95'}`}>
            <div className={`w-11 h-11 flex items-center justify-center rounded-lg transition-all duration-300 ${isActive('/dashboard') ? 'bg-[#2A1D17]/85' : ''}`}>
              <Home size={24} />
            </div>
          </Link>

          <button className="text-slate-300 hover:text-white active:scale-95 transition-transform flex flex-col items-center">
            <div className="text-[#8B6B3D] w-11 h-11 flex items-center justify-center rounded-lg">
              <Users size={24} />
            </div>
          </button>

          {/* 中央に強調表示するボタン（例えば新規作成など）があればここに配置できますが、今回はフラットに並べます */}
          {/* <button className="p-2 text-slate-300 hover:text-white active:scale-95 transition-transform flex flex-col items-center">
            <div className="text-[#8B6B3D] p-2 rounded-lg">
              <Folder size={24} />
            </div>
          </button> */}

          <Link to="/settings" className={`active:scale-95 transition-transform flex flex-col items-center 
            ${isActive('/settings') ? 'text-[#D5BA7A] -translate-y' : 'text-[#8B6B3D] active:scale-95'}`}>
            <div className={`w-11 h-11 flex items-center justify-center rounded-lg transition-all duration-300 ${isActive('/settings') ? 'bg-[#2A1D17]/85' : ''} `}>
              <Settings size={24} />
            </div>
          </Link>

					<button className={`w-11 h-11 rounded-lg active:scale-95 transition-colors flex items-center justify-center text-[#8B6B3D] hover:text-white cursor-pointer shadow-inner
						`}>
						<LogOut size={24} onClick={handleLogout}/>
					</button>

        </div >
      </div >
    </>
  )
};
export default AdminLayout;