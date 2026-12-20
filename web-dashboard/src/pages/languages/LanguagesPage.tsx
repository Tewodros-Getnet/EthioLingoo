import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Plus, Edit2, Globe } from 'lucide-react';

interface Language {
  id: string;
  languageId: string;
  name: string;
  code: 'am' | 'om';
  isActive: boolean;
  createdAt: any;
}

export default function LanguagesPage() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: 'am' as 'am' | 'om',
    isActive: true,
  });

  useEffect(() => {
    loadLanguages();
  }, []);

  const loadLanguages = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'languages'));
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Language[];
      setLanguages(data);
    } catch (error) {
      console.error('Failed to load languages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update existing language
        const languageRef = doc(db, 'languages', editingId);
        await updateDoc(languageRef, {
          name: formData.name,
          code: formData.code,
          isActive: formData.isActive,
          updatedAt: serverTimestamp(),
        });
      } else {
        // Create new language
        await addDoc(collection(db, 'languages'), {
          languageId: `${formData.code}_${Date.now()}`,
          name: formData.name,
          code: formData.code,
          isActive: formData.isActive,
          createdAt: serverTimestamp(),
        });
      }
      
      setShowModal(false);
      resetForm();
      loadLanguages();
    } catch (error) {
      console.error('Failed to save language:', error);
      alert('Failed to save language. Please try again.');
    }
  };

  const handleEdit = (language: Language) => {
    setEditingId(language.id);
    setFormData({
      name: language.name,
      code: language.code,
      isActive: language.isActive,
    });
    setShowModal(true);
  };

  const toggleActive = async (language: Language) => {
    try {
      const languageRef = doc(db, 'languages', language.id);
      await updateDoc(languageRef, {
        isActive: !language.isActive,
        updatedAt: serverTimestamp(),
      });
      loadLanguages();
    } catch (error) {
      console.error('Failed to toggle language status:', error);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', code: 'am', isActive: true });
    setEditingId(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Languages</h1>
          <p className="text-gray-500 mt-1">Manage available learning languages</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowModal(true)}
          className="px-6 py-3 bg-gradient-primary text-white rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          Add Language
        </motion.button>
      </div>

      {loading ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading languages...</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {languages.map((language) => (
            <motion.div
              key={language.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-6 hover:shadow-xl transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center">
                    <Globe className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{language.name}</h3>
                    <p className="text-sm text-gray-500 uppercase font-mono">{language.code}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleEdit(language)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Edit2 size={18} className="text-gray-600" />
                </button>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  language.isActive 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {language.isActive ? 'Active' : 'Inactive'}
                </span>
                <button
                  onClick={() => toggleActive(language)}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  {language.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {languages.length === 0 && !loading && (
        <div className="glass rounded-2xl p-12 text-center">
          <Globe size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No languages yet</p>
          <p className="text-gray-400 text-sm mt-2">Click "Add Language" to create your first language</p>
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
              {editingId ? 'Edit Language' : 'Add New Language'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Language Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Amharic"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Language Code *
                </label>
                <select
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value as 'am' | 'om' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="am">am (Amharic)</option>
                  <option value="om">om (Afaan Oromo)</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                  Active (visible to learners)
                </label>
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
                  className="flex-1 px-6 py-3 bg-gradient-primary text-white rounded-lg shadow-lg hover:shadow-xl transition-all"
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
