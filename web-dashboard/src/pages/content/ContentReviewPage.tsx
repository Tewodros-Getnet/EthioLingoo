import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, doc, serverTimestamp, query, where, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { CheckCircle, XCircle, FileText, Calendar } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface Lesson {
  id: string;
  lessonId: string;
  unitId: string;
  title: string;
  explanation: string;
  status: 'draft' | 'pendingReview' | 'published' | 'rejected';
  version: number;
  createdBy?: string;
  createdAt: any;
  updatedAt: any;
}

interface Unit {
  id: string;
  unitId: string;
  title: string;
}

export default function ContentReviewPage() {
  const { user } = useAuthStore();
  const [pendingLessons, setPendingLessons] = useState<Lesson[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load units
      const unitsSnapshot = await getDocs(collection(db, 'units'));
      setUnits(unitsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Unit[]);

      // Load pending lessons
      const lessonsQuery = query(
        collection(db, 'lessons'),
        where('status', '==', 'pendingReview')
      );
      const lessonsSnapshot = await getDocs(lessonsQuery);
      setPendingLessons(lessonsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Lesson[]);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUnitName = (unitId: string) => {
    const unit = units.find(u => u.unitId === unitId);
    return unit?.title || unitId;
  };

  const handleApprove = async (lesson: Lesson) => {
    if (!confirm(`Approve "${lesson.title}" and publish it to learners?`)) return;
    
    setProcessing(true);
    try {
      const lessonRef = doc(db, 'lessons', lesson.id);
      await updateDoc(lessonRef, {
        status: 'published',
        reviewedBy: user?.uid,
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Create audit log entry (optional - requires auditLogs collection)
      await createAuditLog('approve_content', lesson.id, 'lesson');

      alert('Content approved and published!');
      setSelectedLesson(null);
      loadData();
    } catch (error) {
      console.error('Failed to approve content:', error);
      alert('Failed to approve content. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (lesson: Lesson) => {
    if (!reviewComment.trim()) {
      alert('Please provide a reason for rejection.');
      return;
    }

    if (!confirm(`Reject "${lesson.title}" and send it back for revision?`)) return;
    
    setProcessing(true);
    try {
      const lessonRef = doc(db, 'lessons', lesson.id);
      await updateDoc(lessonRef, {
        status: 'rejected',
        reviewedBy: user?.uid,
        reviewComment,
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Create audit log entry
      await createAuditLog('reject_content', lesson.id, 'lesson', reviewComment);

      alert('Content rejected with feedback.');
      setSelectedLesson(null);
      setReviewComment('');
      loadData();
    } catch (error) {
      console.error('Failed to reject content:', error);
      alert('Failed to reject content. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const createAuditLog = async (action: string, targetId: string, targetType: string, details?: string) => {
    try {
      await addDoc(collection(db, 'auditLogs'), {
        logId: `log_${Date.now()}`,
        actorId: user?.uid,
        action,
        targetId,
        targetType,
        details: details || '',
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      console.error('Failed to create audit log:', error);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    try {
      return timestamp.toDate().toLocaleDateString();
    } catch {
      return 'N/A';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Content Review</h1>
        <p className="text-gray-500 mt-1">Review and approve pending content submissions</p>
      </div>

      {loading ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading pending content...</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pendingLessons.map((lesson) => (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-xl p-5 hover:shadow-xl transition-all cursor-pointer"
                onClick={() => setSelectedLesson(lesson)}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                    <FileText className="text-white" size={20} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1">{lesson.title}</h3>
                    <p className="text-xs text-gray-600">📚 {getUnitName(lesson.unitId)}</p>
                  </div>
                </div>

                <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                  {lesson.explanation}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar size={12} />
                    {formatDate(lesson.updatedAt)}
                  </span>
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded">
                    v{lesson.version}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {pendingLessons.length === 0 && (
            <div className="glass rounded-2xl p-12 text-center">
              <CheckCircle size={48} className="text-green-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">All caught up!</p>
              <p className="text-gray-400 text-sm mt-2">No pending content submissions to review</p>
            </div>
          )}
        </>
      )}

      {/* Review Modal */}
      {selectedLesson && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 my-8"
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedLesson.title}</h2>
                <p className="text-sm text-gray-600 mt-1">
                  📚 {getUnitName(selectedLesson.unitId)} • v{selectedLesson.version}
                </p>
              </div>
              <button
                onClick={() => setSelectedLesson(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-bold text-gray-700 mb-2">Lesson Explanation</h3>
                <p className="text-gray-900 whitespace-pre-wrap">{selectedLesson.explanation}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Submitted:</span>
                  <span className="ml-2 font-medium text-gray-900">{formatDate(selectedLesson.updatedAt)}</span>
                </div>
                <div>
                  <span className="text-gray-500">Version:</span>
                  <span className="ml-2 font-medium text-gray-900">v{selectedLesson.version}</span>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  💡 <strong>Review Checklist:</strong>
                </p>
                <ul className="text-sm text-blue-700 mt-2 space-y-1 ml-4">
                  <li>✓ Content is accurate and appropriate</li>
                  <li>✓ Explanation is clear and helpful</li>
                  <li>✓ Grammar and spelling are correct</li>
                  <li>✓ Fits the unit and level progression</li>
                </ul>
              </div>

              {/* Rejection Comment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Feedback / Reason for Rejection (optional for approval, required for rejection)
                </label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Provide feedback for the content creator..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedLesson(null)}
                disabled={processing}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(selectedLesson)}
                disabled={processing}
                className="flex-1 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <XCircle size={18} />
                Reject
              </button>
              <button
                onClick={() => handleApprove(selectedLesson)}
                disabled={processing}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <CheckCircle size={18} />
                Approve & Publish
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
