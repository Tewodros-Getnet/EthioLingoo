import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { MdCheckCircle, MdAdd, MdEdit } from 'react-icons/md';

interface Activity {
  id: string;
  type: string;
  action: string;
  item: string;
  time: string;
  color: 'primary' | 'success' | 'warning' | 'error';
}

export default function RecentActivity() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecentActivities();
  }, []);

  const loadRecentActivities = async () => {
    try {
      const activitiesData: Activity[] = [];

      // Get recent lessons
      const lessonsQuery = query(
        collection(db, 'lessons'),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const lessonsSnap = await getDocs(lessonsQuery);
      
      lessonsSnap.forEach(doc => {
        const data = doc.data();
        activitiesData.push({
          id: doc.id,
          type: 'lesson',
          action: 'created lesson',
          item: data.title || 'Untitled Lesson',
          time: formatTimestamp(data.createdAt),
          color: 'primary',
        });
      });

      // Sort by most recent
      activitiesData.sort((a, b) => {
        // Most recent first (simpler sort since we're just showing recent)
        return 0;
      });

      setActivities(activitiesData.slice(0, 4));
    } catch (error) {
      console.error('Failed to load activities:', error);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'just now';
    
    try {
      const date = timestamp.toDate();
      const now = new Date();
      const diff = Math.floor((now.getTime() - date.getTime()) / 1000); // seconds
      
      if (diff < 60) return 'just now';
      if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
      if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
      return `${Math.floor(diff / 86400)} days ago`;
    } catch {
      return 'recently';
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'lesson':
        return <MdAdd className="text-xl" />;
      case 'approved':
        return <MdCheckCircle className="text-xl" />;
      default:
        return <MdEdit className="text-xl" />;
    }
  };

  const colorClasses = {
    primary: 'bg-primary-100 text-primary-600',
    success: 'bg-success-100 text-success-600',
    warning: 'bg-warning-100 text-warning-600',
    error: 'bg-error-100 text-error-600',
  };

  if (loading) {
    return (
      <div className="glass rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass rounded-2xl p-6"
    >
      <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
      
      {activities.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No recent activity yet</p>
          <p className="text-sm text-gray-400 mt-2">Start creating content to see activity here</p>
        </div>
      ) : (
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
              <div className={`flex-shrink-0 w-12 h-12 rounded-full ${colorClasses[activity.color]} flex items-center justify-center`}>
                {getIcon(activity.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  <span className="text-gray-600">{activity.action}</span>{' '}
                  <span className="font-semibold">{activity.item}</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {activities.length > 0 && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-6 py-3 text-primary-600 font-medium border-2 border-primary-200 rounded-lg hover:bg-primary-50 transition-colors"
        >
          View All Activity
        </motion.button>
      )}
    </motion.div>
  );
}
