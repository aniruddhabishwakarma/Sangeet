import { Heart, Music, User, Home, Library, Radio, ListMusic } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const navigationItems = [
    {
      to: "/",
      icon: Home,
      label: "Home",
      badge: null
    },
    {
      to: "liked",
      icon: Heart,
      label: "Liked Songs",
      badge: null
    },
    {
      to: "playlists",
      icon: ListMusic,
      label: "Playlists",
      badge: null
    },
    {
      to: "following",
      icon: User,
      label: "Following",
      badge: null
    }
  ];

  return (
    <div className="fixed left-2 top-[4.5rem] bottom-2 bg-black transition-all duration-300 w-64 flex flex-col gap-2 z-30">
      {/* Navigation Section */}
      <div className="bg-[#121212] rounded-lg p-4 flex-shrink-0">
        <nav className="space-y-4">
          {navigationItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `group flex items-center gap-4 px-3 py-2 rounded-md font-semibold text-[15px] transition-all duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'text-gray-400 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-6 h-6 flex-shrink-0 transition-all duration-200 ${
                        isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Library Section */}
      <div className="bg-[#121212] rounded-lg p-4 flex-1 flex flex-col overflow-hidden">
        {/* Library Header */}
        <div className="flex items-center justify-between mb-4">
          <button className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors group">
            <Library className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
            <span className="font-semibold text-[15px]">Your Library</span>
          </button>
        </div>

        {/* Library Navigation Items */}
        <nav className="space-y-2 overflow-y-auto flex-1 pr-2 custom-scrollbar">
          {navigationItems.slice(2).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `group flex items-center gap-4 px-3 py-3 rounded-md transition-all duration-200 ${
                    isActive
                      ? 'bg-[#282828] text-white'
                      : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className={`w-12 h-12 rounded flex items-center justify-center flex-shrink-0 ${
                      isActive ? 'bg-green-500' : 'bg-[#282828] group-hover:bg-[#333]'
                    } transition-colors duration-200`}>
                      <Icon className={`w-5 h-5 ${isActive ? 'text-black' : 'text-white'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[15px] truncate">{item.label}</p>
                      <p className="text-xs text-gray-400 truncate">Library</p>
                    </div>
                  </>
                )}
              </NavLink>
            );
          })}

          {/* Placeholder library items */}
          <div className="mt-6 space-y-3">
            <div className="group flex items-center gap-4 px-3 py-3 rounded-md hover:bg-[#1a1a1a] transition-all duration-200 cursor-pointer">
              <div className="w-12 h-12 rounded bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                <Music className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[15px] text-gray-400 group-hover:text-white truncate transition-colors">Create Playlist</p>
                <p className="text-xs text-gray-500">Start fresh</p>
              </div>
            </div>

            <div className="group flex items-center gap-4 px-3 py-3 rounded-md hover:bg-[#1a1a1a] transition-all duration-200 cursor-pointer">
              <div className="w-12 h-12 rounded bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                <Radio className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[15px] text-gray-400 group-hover:text-white truncate transition-colors">Your Episodes</p>
                <p className="text-xs text-gray-500">Saved episodes</p>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;
