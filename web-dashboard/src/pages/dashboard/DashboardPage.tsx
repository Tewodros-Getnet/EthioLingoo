import { motion } from 'framer-motion';
import StatsCard from '../../components/dashboard/StatsCard';
import RecentActivity from '../../components/dashboard/RecentActivity';
import { MdAdd, MdPeople, MdMenuBook, MdLanguage, MdLibraryBooks, MdQuestionAnswer } from 'react-icons/md';

export default function DashboardPage() {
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
          className="px-6 py-3 bg-gradient-primary text-white rounded-lg shadow-lg hover:shadow-xl transition-all"
        >
          <span className="flex items-center space-x-2">
            <MdAdd className="text-xl" />
            <span>Add Content</span>
          </span>
        </motion.button>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Users"
          value="1,234"
          change="+12%"
          icon={<MdPeople className="text-3xl" />}
          gradient="from-primary-500 to-primary-600"
        />
        <StatsCard
          title="Total Lessons"
          value="156"
          change="+8%"
          icon={<MdMenuBook className="text-3xl" />}
          gradient="from-success-500 to-success-600"
        />
        <StatsCard
          title="Pending Review"
          value="23"
          change="-5%"
          icon={<MdQuestionAnswer className="text-3xl" />}
          gradient="from-warning-500 to-warning-600"
        />
        <StatsCard
          title="Active Learners"
          value="892"
          change="+18%"
          icon={<MdPeople className="text-3xl" />}
          gradient="from-error-500 to-error-600"
        />
      </div>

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
            />
            <QuickActionButton
              icon={<MdLibraryBooks />}
              label="Create Unit"
              color="success"
            />
            <QuickActionButton
              icon={<MdMenuBook />}
              label="Add Lesson"
              color="warning"
            />
            <QuickActionButton
              icon={<MdQuestionAnswer />}
              label="Create Question"
              color="error"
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
}: {
  icon: React.ReactNode;
  label: string;
  color: 'primary' | 'success' | 'warning' | 'error';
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
      className={`w-full flex items-center space-x-3 p-4 bg-gradient-to-r ${gradients[color]} text-white rounded-lg shadow-md hover:shadow-lg transition-all`}
    >
      <span className="text-2xl">{icon}</span>
      <span className="font-medium">{label}</span>
    </motion.button>
  );
}
