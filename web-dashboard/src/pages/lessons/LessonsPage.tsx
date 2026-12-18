import { motion } from 'framer-motion';

export default function LessonsPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Lessons</h1>
        <button className="px-6 py-3 bg-gradient-error text-white rounded-lg shadow-lg hover:shadow-xl transition-all">
          + Add Lesson
        </button>
      </div>
      
      <div className="glass rounded-2xl p-6">
        <p className="text-gray-500">Lessons management coming soon...</p>
      </div>
    </motion.div>
  );
}
