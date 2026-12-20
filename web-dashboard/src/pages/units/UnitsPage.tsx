import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, updateDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Plus, Edit2, BookOpen, Filter } from 'lucide-react';

interface Unit {
  id: string;
  unitId: string;
  levelId: string;
  title: string;
  sequence: number;
  createdAt: any;
}

interface Level {
  id: string;
  levelId: string;
  languageId: string;
  name: string;
}

interface Language {
  id: string;
  languageId: string;
  name: string;
}

export default function UnitsPage() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [formData, setFormData] = useState({
    levelId: '',
    title: '',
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
      const levelsSnapshot = await getDocs(collection(db, 'levels'));
      const levelsData = levelsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Level[];
      setLevels(levelsData);

      // Load units
      const unitsQuery = query(collection(db, 'units'), orderBy('sequence', 'asc'));
      const unitsSnapshot = await getDocs(unitsQuery);
      const unitsData = unitsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Unit[];
      setUnits(unitsData);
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
        const unitRef = doc(db, 'units', editingId);
        await updateDoc(unitRef, {
          levelId: formData.levelId,
          title: formData.title,
          sequence: formData.sequence,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'units'), {
          unitId: `unit_${Date.now()}`,
          levelId: formData.levelId,
          title: formData.title,
          sequence: formData.sequence,
          createdAt: serverTimestamp(),
        });
      }
      
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Failed to save unit:', error);
      alert('Failed to save unit. Please try again.');
    }
  };

  const handleEdit = (unit: Unit) => {
    setEditingId(unit.id);
    setFormData({
      levelId: unit.levelId,
      title: unit.title,
      sequence: unit.sequence,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({ levelId: '', title: '', sequence: 1 });
    setEditingId(null);
  };

  const getLevelName = (levelId: string) => {
    const level = levels.find(l => l.levelId === levelId);
    return level?.name || levelId;
  };

  const getLanguageName = (languageId: string) => {
    const lang = languages.find(l => l.languageId === languageId);
    return lang?.name || languageId;
  };

  const getFilteredUnits = () => {
    let filtered = units;
    
    if (selectedLevel) {
      filtered = filtered.filter(u => u.levelId === selectedLevel);
    } else if (selectedLanguage) {
      const languageLevels = levels.filter(l => l.languageId === selectedLanguage).map(l => l.levelId);
      filtered = filtered.filter(u => languageLevels.includes(u.levelId));
    }
    
    return filtered;
  };

  const filteredUnits = getFilteredUnits();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Units</h1>
          <p className="text-gray-500 mt-1">Organize lessons into thematic units</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowModal(true)}
          className="px-6 py-3 bg-gradient-warning text-white rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          Add Unit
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
            value={selectedLanguage}
            onChange={(e) => {
              setSelectedLanguage(e.target.value);
              setSelectedLevel('');
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">All Languages</option>
            {languages.map(lang => (
              <option key={lang.id} value={lang.languageId}>{lang.name}</option>
            ))}
          </select>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">All Levels</option>
            {levels
              .filter(l => !selectedLanguage || l.languageId === selectedLanguage)
              .map(level => (
                <option key={level.id} value={level.levelId}>{level.name}</option>
              ))}
          </select>

          {(selectedLanguage || selectedLevel) && (
            <button
              onClick={() => {
                setSelectedLanguage('');
                setSelectedLevel('');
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
          <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading units...</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredUnits.map((unit, index) => {
            const level = levels.find(l => l.levelId === unit.levelId);
            return (
              <motion.div
                key={unit.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass rounded-xl p-5 hover:shadow-xl transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-gradient-warning rounded-lg flex items-center justify-center">
                        <BookOpen className="text-white" size={16} />
                      </div>
                      <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-bold rounded">
                        #{unit.sequence}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{unit.title}</h3>
                    <div className="space-y-1">
                      <p className="text-xs text-gray-600">
                        📊 {getLevelName(unit.levelId)}
                      </p>
                      {level && (
                        <p className="text-xs text-gray-600">
                          🌍 {getLanguageName(level.languageId)}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleEdit(unit)}
                    className="p-2 hover:bg-white rounded-lg transition-colors"
                  >
                    <Edit2 size={16} className="text-gray-600" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {filteredUnits.length === 0 && !loading && (
        <div className="glass rounded-2xl p-12 text-center">
          <BookOpen size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">
            {selectedLanguage || selectedLevel ? 'No units found with current filters' : 'No units yet'}
          </p>
          <p className="text-gray-400 text-sm mt-2">
            {selectedLanguage || selectedLevel 
              ? 'Try different filter options or create a new unit' 
              : 'Click "Add Unit" to create your first unit'}
          </p>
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
              {editingId ? 'Edit Unit' : 'Add New Unit'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Level *
                </label>
                <select
                  required
                  value={formData.levelId}
                  onChange={(e) => setFormData({ ...formData, levelId: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">Select a level</option>
                  {levels.map(level => (
                    <option key={level.id} value={level.levelId}>
                      {level.name} - {getLanguageName(level.languageId)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Unit Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Greetings and Introductions"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Order within the level</p>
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
                  className="flex-1 px-6 py-3 bg-gradient-warning text-white rounded-lg shadow-lg hover:shadow-xl transition-all"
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
