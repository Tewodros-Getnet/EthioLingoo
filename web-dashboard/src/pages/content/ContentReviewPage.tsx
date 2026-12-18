import { motion } from 'framer-motion';

export default function ContentReviewPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <h1 className="text-3xl font-bold text-gray-900">Content Review</h1>
      
      <div className="glass rounded-2xl p-6">
        <p className="text-gray-500">Content review workflow coming soon...</p>
      </div>
    </motion.div>
  );
}
