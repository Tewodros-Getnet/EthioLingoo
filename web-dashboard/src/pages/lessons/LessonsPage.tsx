import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, updateDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Plus, Edit2, BookMarked, Filter, FileText, Send, CheckCircle, XCircle } from 'lucide-react';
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
  levelId: string;
  title: string;
}

export default function LessonsPage() {
  const { user } = useAuthStore();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterUnit, setFilterUnit] = useState<string>('');
  
  const [formData, setFormData] = useState({
    unitId: '',
    title: '',
    explanation: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load units
      const unitsSnapshot = await getDocs(collection(db, 'units'));
      setUnits(unitsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Unit[]);

      // Load lessons
      const lessonsQuery = query(collection(db, 'lessons'), orderBy('updatedAt', 'desc'));
      const lessonsSnapshot = await getDocs(lessonsQuery);
      setLessons(lessonsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Lesson[]);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        const lessonRef = doc(db, 'lessons', editingId);
        await updateDoc(lessonRef, {
          unitId: formData.unitId,
          title: formData.title,
          explanation: formData.explanation,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'lessons'), {
          lessonId: `lesson_${Date.now()}`,
          unitId: formData.unitId,
          title: formData.title,
          explanation: formData.explanation,
          status: 'draft',
          version: 1,
          createdBy: user?.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Failed to save lesson:', error);
      alert('Failed to save lesson. Please try again.');
    }
  };

  const handleSubmitForReview = async (lessonId: string) => {
    if (!confirm('Submit this lesson for review?')) return;
    
    try {
      const lessonRef = doc(db, 'lessons', lessonId);
      await updateDoc(lessonRef, {
        status: 'pendingReview',
        updatedAt: serverTimestamp(),
      });
      loadData();
    } catch (error) {
      console.error('Failed to submit for review:', error);
      alert('Failed to submit for review.');
    }
  };

  const handleEdit = (lesson: Lesson) => {
    setEditingId(lesson.id);
    setFormData({
      unitId: lesson.unitId,
      title: lesson.title,
      explanation: lesson.explanation,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({ unitId: '', title: '', explanation: '' });
    setEditingId(null);
  };

  const getUnitName = (unitId: string) => {
    const unit = units.find(u => u.unitId === unitId);
    return unit?.title || unitId;
  };

  const getFilteredLessons = () => {
    let filtered = lessons;
    
    if (filterStatus) {
      filtered = filtered.filter(l => l.status === filterStatus);
    }
    
    if (filterUnit) {
      filtered = filtered.filter(l => l.unitId === filterUnit);
    }
    
    return filtered;
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      draft: 'bg-gray-100 text-gray-700',
      pendingReview: 'bg-yellow-100 text-yellow-700',
      published: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
    };
    return styles[status as keyof typeof styles] || styles.draft;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <FileText size={14} />;
      case 'pendingReview': return <Send size={14} />;
      case 'published': return <CheckCircle size={14} />;
      case 'rejected': return <XCircle size={14} />;
      default: return <FileText size={14} />;
    }
  };

  const filteredLessons = getFilteredLessons();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lessons</h1>
          <p className="text-gray-500 mt-1">Create and manage lesson content</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowModal(true)}
          className="px-6 py-3 bg-gradient-error text-white rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          Add Lesson
        </motion.button>
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter by:</span>
          </div>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="pendingReview">Pending Review</option>
            <option value="published">Published</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={filterUnit}
            onChange={(e) => setFilterUnit(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">All Units</option>
            {units.map(unit => (
              <option key={unit.id} value={unit.unitId}>{unit.title}</option>
            ))}
          </select>

          {(filterStatus || filterUnit) && (
            <button
              onClick={() => {
                setFilterStatus('');
                setFilterUnit('');
              }}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading lessons...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLessons.map((lesson, index) => (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="glass rounded-xl p-5 hover:shadow-xl transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-gradient-error rounded-lg flex items-center justify-center">
                      <BookMarked className="text-white" size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{lesson.title}</h3>
                      <p className="text-sm text-gray-600">📚 {getUnitName(lesson.unitId)}</p>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 text-sm mt-3 line-clamp-2">
                    {lesson.explanation}
                  </p>

                  <div className="flex items-center gap-3 mt-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusBadge(lesson.status)}`}>
                      {getStatusIcon(lesson.status)}
                      {lesson.status.charAt(0).toUpperCase() + lesson.status.slice(1)}
                    </span>
                    <span className="text-xs text-gray-500">v{lesson.version}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  {lesson.status === 'draft' && (
                    <button
                      onClick={() => handleSubmitForReview(lesson.id)}
                      className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                    >
                      <Send size={14} />
                      Submit
                    </button>
                  )}
                  {(lesson.status === 'draft' || lesson.status === 'rejected') && (
                    <button
                      onClick={() => handleEdit(lesson)}
                      className="p-2 hover:bg-white rounded-lg transition-colors"
                    >
                      <Edit2 size={18} className="text-gray-600" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {filteredLessons.length === 0 && !loading && (
        <div className="glass rounded-2xl p-12 text-center">
          <BookMarked size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">
            {filterStatus || filterUnit ? 'No lessons found with current filters' : 'No lessons yet'}
          </p>
          <p className="text-gray-400 text-sm mt-2">
            {filterStatus || filterUnit 
              ? 'Try different filter options or create a new lesson' 
              : 'Click "Add Lesson" to create your first lesson'}
          </p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 my-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingId ? 'Edit Lesson' : 'Add New Lesson'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Unit *
                </label>
                <select
                  required
                  value={formData.unitId}
                  onChange={(e) => setFormData({ ...formData, unitId: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">Select a unit</option>
                  {units.map(unit => (
                    <option key={unit.id} value={unit.unitId}>{unit.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lesson Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Basic Greetings"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Explanation *
                </label>
                <textarea
                  required
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  placeholder="Provide a detailed explanation of the lesson content..."
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will be shown to learners before they start exercises
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  💡 <strong>Note:</strong> New lessons are saved as drafts. 
                  After creating exercises, you can submit for review.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-error text-white rounded-lg shadow-lg hover:shadow-xl transition-all"
                >
                  {editingId ? 'Update' : 'Create Draft'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
