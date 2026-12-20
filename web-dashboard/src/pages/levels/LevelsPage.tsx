import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, updateDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Plus, Edit2, Award, ChevronRight } from 'lucide-react';

interface Level {
  id: string;
  levelId: string;
  languageId: string;
  name: string;
  sequence: number;
  assessmentId?: string;
  createdAt: any;
}

interface Language {
  id: string;
  languageId: string;
  name: string;
  code: string;
}

export default function LevelsPage() {
  const [levels, setLevels] = useState<Level[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    languageId: '',
    name: '',
    sequence: 1,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load languages
      const langSnapshot = await getDocs(collection(db, 'languages'));
      const langData = langSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Language[];
      setLanguages(langData);

      // Load levels
      const levelsQuery = query(collection(db, 'levels'), orderBy('sequence', 'asc'));
      const levelsSnapshot = await getDocs(levelsQuery);
      const levelsData = levelsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Level[];
      setLevels(levelsData);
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
        const levelRef = doc(db, 'levels', editingId);
        await updateDoc(levelRef, {
          languageId: formData.languageId,
          name: formData.name,
          sequence: formData.sequence,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'levels'), {
          levelId: `level_${Date.now()}`,
          languageId: formData.languageId,
          name: formData.name,
          sequence: formData.sequence,
          createdAt: serverTimestamp(),
        });
      }
      
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Failed to save level:', error);
      alert('Failed to save level. Please try again.');
    }
  };

  const handleEdit = (level: Level) => {
    setEditingId(level.id);
    setFormData({
      languageId: level.languageId,
      name: level.name,
      sequence: level.sequence,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({ languageId: '', name: '', sequence: 1 });
    setEditingId(null);
  };

  const getLanguageName = (languageId: string) => {
    const lang = languages.find(l => l.languageId === languageId);
    return lang?.name || languageId;
  };

  const getLevelsByLanguage = () => {
    const grouped: { [key: string]: Level[] } = {};
    levels.forEach(level => {
      if (!grouped[level.languageId]) {
        grouped[level.languageId] = [];
      }
      grouped[level.languageId].push(level);
    });
    return grouped;
  };

  const groupedLevels = getLevelsByLanguage();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Levels</h1>
          <p className="text-gray-500 mt-1">Manage learning progression levels</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowModal(true)}
          className="px-6 py-3 bg-gradient-success text-white rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          Add Level
        </motion.button>
      </div>

      {loading ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading levels...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedLevels).map(([languageId, languageLevels]) => (
            <div key={languageId} className="glass rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="text-green-600" size={24} />
                {getLanguageName(languageId)}
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {languageLevels.map((level, index) => (
                  <motion.div
                    key={level.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white ${
                          level.sequence === 1 ? 'bg-gradient-to-br from-green-400 to-green-600' :
                          level.sequence === 2 ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
                          'bg-gradient-to-br from-purple-400 to-purple-600'
                        }`}>
                          {level.sequence}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{level.name}</h3>
                          <p className="text-xs text-gray-500">Level {level.sequence}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleEdit(level)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} className="text-gray-600" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                      <span className="text-xs text-gray-500">
                        {level.assessmentId ? 'Has assessment' : 'No assessment'}
                      </span>
                      <ChevronRight size={16} className="text-gray-400" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {levels.length === 0 && !loading && (
        <div className="glass rounded-2xl p-12 text-center">
          <Award size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No levels yet</p>
          <p className="text-gray-400 text-sm mt-2">Click "Add Level" to create your first level</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingId ? 'Edit Level' : 'Add New Level'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Language *
                </label>
                <select
                  required
                  value={formData.languageId}
                  onChange={(e) => setFormData({ ...formData, languageId: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select a language</option>
                  {languages.map(lang => (
                    <option key={lang.id} value={lang.languageId}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Level Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Beginner, Intermediate, Advanced"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sequence (Order) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.sequence}
                  onChange={(e) => setFormData({ ...formData, sequence: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">1 = First level, 2 = Second level, etc.</p>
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
                  className="flex-1 px-6 py-3 bg-gradient-success text-white rounded-lg shadow-lg hover:shadow-xl transition-all"
                >
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
