import { motion } from 'framer-motion';

export default function RecentActivity() {
  const activities = [
    { id: 1, type: 'lesson', action: 'created', user: 'John Doe', item: 'Greetings in Amharic', time: '2 hours ago', icon: '📖', color: 'primary' },
    { id: 2, type: 'review', action: 'approved', user: 'Admin', item: 'Unit 3 - Numbers', time: '4 hours ago', icon: '✅', color: 'success' },
    { id: 3, type: 'user', action: 'registered', user: 'Jane Smith', item: 'New learner', time: '5 hours ago', icon: '👤', color: 'warning' },
    { id: 4, type: 'question', action: 'added', user: 'Mike Johnson', item: '10 new questions', time: '6 hours ago', icon: '❓', color: 'error' },
  ];

  const colorClasses = {
    primary: 'bg-primary-100 text-primary-600',
    success: 'bg-success-100 text-success-600',
    warning: 'bg-warning-100 text-warning-600',
    error: 'bg-error-100 text-error-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass rounded-2xl p-6"
    >
      <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
      
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ x: 5 }}
            className="flex items-start space-x-4 p-4 bg-white rounded-lg border border-gray-100 hover:shadow-md transition-all"
          >
            <div className={`flex-shrink-0 w-12 h-12 rounded-full ${colorClasses[activity.color as keyof typeof colorClasses]} flex items-center justify-center`}>
              <span className="text-2xl">{activity.icon}</span>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">
                <span className="font-semibold">{activity.user}</span>{' '}
                <span className="text-gray-600">{activity.action}</span>{' '}
                <span className="font-semibold">{activity.item}</span>
              </p>
              <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
            </div>
            
            <button className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </motion.div>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full mt-6 py-3 text-primary-600 font-medium border-2 border-primary-200 rounded-lg hover:bg-primary-50 transition-colors"
      >
        View All Activity
      </motion.button>
    </motion.div>
  );
}
