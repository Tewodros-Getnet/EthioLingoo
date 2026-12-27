import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import StatsCard from '../../components/dashboard/StatsCard';
import RecentActivity from '../../components/dashboard/RecentActivity';
import { MdAdd, MdPeople, MdMenuBook, MdLanguage, MdLibraryBooks, MdQuestionAnswer } from 'react-icons/md';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    languages: 0,
    levels: 0,
    units: 0,
    lessons: 0,
    pendingReview: 0,
    users: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [
        languagesSnap,
        levelsSnap,
        unitsSnap,
        lessonsSnap,
        pendingSnap,
        usersSnap,
      ] = await Promise.all([
        getDocs(collection(db, 'languages')),
        getDocs(collection(db, 'levels')),
        getDocs(collection(db, 'units')),
        getDocs(collection(db, 'lessons')),
        getDocs(query(collection(db, 'lessons'), where('status', '==', 'pendingReview'))),
        getDocs(collection(db, 'users')),
      ]);

      setStats({
        languages: languagesSnap.size,
        levels: levelsSnap.size,
        units: unitsSnap.size,
        lessons: lessonsSnap.size,
        pendingReview: pendingSnap.size,
        users: usersSnap.size,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back! Here's what's happening.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/languages')}
          className="px-6 py-3 bg-gradient-primary text-white rounded-lg shadow-lg hover:shadow-xl transition-all"
        >
          <span className="flex items-center space-x-2">
            <MdAdd className="text-xl" />
            <span>Add Content</span>
          </span>
        </motion.button>
      </motion.div>

      {/* Stats Grid */}
      {loading ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading stats...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Languages"
            value={stats.languages.toString()}
            change=""
            icon={<MdLanguage className="text-3xl" />}
            gradient="from-primary-500 to-primary-600"
          />
          <StatsCard
            title="Levels"
            value={stats.levels.toString()}
            change=""
            icon={<MdLibraryBooks className="text-3xl" />}
            gradient="from-success-500 to-success-600"
          />
          <StatsCard
            title="Units"
            value={stats.units.toString()}
            change=""
            icon={<MdMenuBook className="text-3xl" />}
            gradient="from-warning-500 to-warning-600"
          />
          <StatsCard
            title="Lessons"
            value={stats.lessons.toString()}
            change=""
            icon={<MdQuestionAnswer className="text-3xl" />}
            gradient="from-error-500 to-error-600"
          />
        </div>
      )}

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <RecentActivity />
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6"
        >
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <QuickActionButton
              icon={<MdLanguage />}
              label="Add Language"
              color="primary"
              onClick={() => navigate('/languages')}
            />
            <QuickActionButton
              icon={<MdLibraryBooks />}
              label="Create Unit"
              color="success"
              onClick={() => navigate('/units')}
            />
            <QuickActionButton
              icon={<MdMenuBook />}
              label="Add Lesson"
              color="warning"
              onClick={() => navigate('/lessons')}
            />
            <QuickActionButton
              icon={<MdQuestionAnswer />}
              label="Create Question"
              color="error"
              onClick={() => navigate('/questions')}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function QuickActionButton({
  icon,
  label,
  color,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  color: 'primary' | 'success' | 'warning' | 'error';
  onClick: () => void;
}) {
  const gradients = {
    primary: 'from-primary-500 to-primary-600',
    success: 'from-success-500 to-success-600',
    warning: 'from-warning-500 to-warning-600',
    error: 'from-error-500 to-error-600',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, x: 5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full flex items-center space-x-3 p-4 bg-gradient-to-r ${gradients[color]} text-white rounded-lg shadow-md hover:shadow-lg transition-all`}
    >
      <span className="text-2xl">{icon}</span>
      <span className="font-medium">{label}</span>
    </motion.button>
  );
}
