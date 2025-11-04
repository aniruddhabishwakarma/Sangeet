import { useState, useEffect } from 'react';
import { Bell, User, Menu } from 'lucide-react';

const AdminNavbar = ({ sidebarOpen, setSidebarOpen }) => {
  const [adminUser, setAdminUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem('adminUser');
    if (user) {
      setAdminUser(JSON.parse(user));
    }
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-16 bg-gradient-to-b from-black to-black/95 backdrop-blur-lg border-b border-white/5 flex items-center justify-between px-6 z-50">
      {/* Left - Hamburger + Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-white/10 rounded-lg transition-all duration-200 text-gray-400 hover:text-white"
          title="Toggle Sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div>
          <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-xs text-gray-400">Manage your music platform</p>
        </div>
      </div>

      {/* Right - Notifications + Admin Profile */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button className="relative p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
        </button>

        {/* Admin Profile */}
        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
          <div className="text-right">
            <p className="text-sm font-semibold text-white">{adminUser?.username || 'Admin'}</p>
            <p className="text-xs text-gray-400">{adminUser?.email}</p>
          </div>
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center ring-2 ring-green-500/30 shadow-lg shadow-green-500/20">
            <User className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNavbar;
