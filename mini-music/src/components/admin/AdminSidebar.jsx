import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Mic2, Music, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminSidebar = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();

  const menuItems = [
    {
      to: '/admin/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard',
      color: 'blue'
    },
    {
      to: '/admin/users',
      icon: Users,
      label: 'Users',
      color: 'green'
    },
    {
      to: '/admin/artists',
      icon: Mic2,
      label: 'Artists',
      color: 'purple'
    },
    {
      to: '/admin/songs',
      icon: Music,
      label: 'Songs',
      color: 'pink'
    }
  ];

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminRefreshToken');
    localStorage.removeItem('adminUser');
    toast.success('Logged out successfully');
    navigate('/admin/login');
  };

  return (
    <>
      {/* Sidebar */}
      <div
        className={`fixed left-2 top-[4.5rem] bottom-2 bg-black border border-white/5 rounded-lg transition-all duration-300 ease-in-out z-40 flex flex-col ${
          isOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Logo/Brand */}
        <div className="h-16 flex items-center justify-center border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-3 px-4">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
              <span className="text-white font-black text-lg">S</span>
            </div>
            {isOpen && (
              <span className="text-white font-black text-xl whitespace-nowrap">
                Admin
              </span>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 py-6 px-3 overflow-y-auto">
          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                      isActive
                        ? `bg-${item.color}-500/10 text-${item.color}-500 border border-${item.color}-500/20`
                        : 'text-gray-400 hover:text-white hover:bg-[#181818]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-5 h-5 flex-shrink-0 transition-colors ${
                          isActive ? `text-${item.color}-500` : ''
                        }`}
                      />
                      {isOpen && (
                        <span className="font-semibold text-sm whitespace-nowrap">
                          {item.label}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Logout Button */}
        <div className="p-3 border-t border-white/5 flex-shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-3 w-full text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200 group"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {isOpen && (
              <span className="font-semibold text-sm whitespace-nowrap">
                Logout
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
};

export default AdminSidebar;
