import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { 
  MdDashboard, 
  MdLanguage, 
  MdTrendingUp, 
  MdLibraryBooks, 
  MdMenuBook, 
  MdQuestionAnswer,
  MdCheckCircle,
  MdPeople,
  MdPlaylistAddCheck
} from 'react-icons/md';
import { FiLogOut } from 'react-icons/fi';

interface SidebarProps {
  isOpen?: boolean;
}

export default function Sidebar({}: SidebarProps) {
  const user = useAuthStore((state) => state.user);
  const userRole = useAuthStore((state) => state.userRole);

  const handleSignOut = async () => {
    await signOut(auth);
    useAuthStore.getState().signOut();
  };

  // Navigation items for Content Manager
  const contentManagerItems = [
    { to: '/', icon: MdDashboard, label: 'Dashboard' },
    { to: '/languages', icon: MdLanguage, label: 'Languages' },
    { to: '/levels', icon: MdTrendingUp, label: 'Levels' },
    { to: '/units', icon: MdLibraryBooks, label: 'Units' },
    { to: '/lessons', icon: MdMenuBook, label: 'Lessons' },
    { to: '/questions', icon: MdQuestionAnswer, label: 'Questions' },
  ];

  // Additional items for SuperAdmin only
  const superAdminOnlyItems = [
    { to: '/content-review', icon: MdCheckCircle, label: 'Content Review' },
    { to: '/users', icon: MdPeople, label: 'Users' },
    { to: '/pending-requests', icon: MdPlaylistAddCheck, label: 'Pending Requests' },
  ];

  // Combine nav items based on role
  const navItems = userRole === 'superAdmin' 
    ? [...contentManagerItems, ...superAdminOnlyItems]
    : contentManagerItems;

  const getRoleBadge = () => {
    if (userRole === 'superAdmin') {
      return { text: 'Super Admin', color: 'bg-gradient-to-r from-error-500 to-error-600' };
    } else if (userRole === 'contentManager') {
      return { text: 'Content Manager', color: 'bg-gradient-to-r from-primary-500 to-primary-600' };
    }
    return { text: 'User', color: 'bg-gray-600' };
  };

  const roleBadge = getRoleBadge();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-64 h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white shadow-2xl flex flex-col"
    >
      {/* Logo */}
      <div className="p-6 border-b border-gray-700">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="flex items-center space-x-3"
        >
          <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
            <span className="text-2xl">🇪🇹</span>
          </div>
          <div>
            <h1 className="text-xl font-bold">EthioLingo</h1>
            <p className="text-xs text-gray-400">Admin Dashboard</p>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item, index) => (
          <motion.div
            key={item.to}
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-primary text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <item.icon className="text-xl" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          </motion.div>
        ))}
      </nav>

      {/* User Info */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
          <div className="w-10 h-10 bg-gradient-warning rounded-full flex items-center justify-center">
            <span className="text-xl">{user?.email?.charAt(0).toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.email}</p>
            <div className={`inline-block mt-1 px-2 py-0.5 ${roleBadge.color} rounded text-xs font-semibold`}>
              {roleBadge.text}
            </div>
          </div>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSignOut}
          className="mt-3 w-full flex items-center justify-center space-x-2 px-4 py-2 bg-error-500 hover:bg-error-600 rounded-lg transition-colors"
        >
          <FiLogOut />
          <span>Sign Out</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
