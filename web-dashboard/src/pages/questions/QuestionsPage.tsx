import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, updateDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Plus, Edit2, HelpCircle, Filter } from 'lucide-react';

interface Exercise {
  id: string;
  exerciseId: string;
  lessonId: string;
  type: 'multipleChoice' | 'translation' | 'listening' | 'matching' | 'sentenceBuilder';
  prompt: string;
  options?: string[];
  answerData: any;
  sequence: number;
  audioAssetId?: string;
  createdAt: any;
}

interface Lesson {
  id: string;
  lessonId: string;
  title: string;
  status: string;
}

export default function QuestionsPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterLesson, setFilterLesson] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('');
  
  const [formData, setFormData] = useState({
    lessonId: '',
    type: 'multipleChoice' as Exercise['type'],
    prompt: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    sequence: 1,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load lessons
      const lessonsSnapshot = await getDocs(collection(db, 'lessons'));
      setLessons(lessonsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Lesson[]);

      // Load exercises
      const exercisesQuery = query(collection(db, 'exercises'), orderBy('sequence', 'asc'));
      const exercisesSnapshot = await getDocs(exercisesQuery);
      setExercises(exercisesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Exercise[]);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const answerData = formData.type === 'multipleChoice' 
        ? { correctIndex: formData.options.indexOf(formData.correctAnswer) }
        : { correctAnswer: formData.correctAnswer };

      if (editingId) {
        const exerciseRef = doc(db, 'exercises', editingId);
        await updateDoc(exerciseRef, {
          lessonId: formData.lessonId,
          type: formData.type,
          prompt: formData.prompt,
          options: formData.type === 'multipleChoice' ? formData.options.filter(o => o.trim()) : undefined,
          answerData,
          sequence: formData.sequence,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'exercises'), {
          exerciseId: `exercise_${Date.now()}`,
          lessonId: formData.lessonId,
          type: formData.type,
          prompt: formData.prompt,
          options: formData.type === 'multipleChoice' ? formData.options.filter(o => o.trim()) : undefined,
          answerData,
          sequence: formData.sequence,
          createdAt: serverTimestamp(),
        });
      }
      
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Failed to save exercise:', error);
      alert('Failed to save question. Please try again.');
    }
  };

  const handleEdit = (exercise: Exercise) => {
    setEditingId(exercise.id);
    
    const correctAnswer = exercise.type === 'multipleChoice' && exercise.options
      ? exercise.options[exercise.answerData.correctIndex]
      : exercise.answerData.correctAnswer || '';

    setFormData({
      lessonId: exercise.lessonId,
      type: exercise.type,
      prompt: exercise.prompt,
      options: exercise.options || ['', '', '', ''],
      correctAnswer,
      sequence: exercise.sequence,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      lessonId: '',
      type: 'multipleChoice',
      prompt: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      sequence: 1,
    });
    setEditingId(null);
  };

  const getLessonTitle = (lessonId: string) => {
    const lesson = lessons.find(l => l.lessonId === lessonId);
    return lesson?.title || lessonId;
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      multipleChoice: 'Multiple Choice',
      translation: 'Translation',
      listening: 'Listening',
      matching: 'Matching',
      sentenceBuilder: 'Sentence Builder',
    };
    return labels[type] || type;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      multipleChoice: 'bg-blue-100 text-blue-700',
      translation: 'bg-purple-100 text-purple-700',
      listening: 'bg-green-100 text-green-700',
      matching: 'bg-orange-100 text-orange-700',
      sentenceBuilder: 'bg-pink-100 text-pink-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getFilteredExercises = () => {
    let filtered = exercises;
    
    if (filterLesson) {
      filtered = filtered.filter(e => e.lessonId === filterLesson);
    }
    
    if (filterType) {
      filtered = filtered.filter(e => e.type === filterType);
    }
    
    return filtered;
  };

  const filteredExercises = getFilteredExercises();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Questions</h1>
          <p className="text-gray-500 mt-1">Create exercises for lessons</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowModal(true)}
          className="px-6 py-3 bg-gradient-primary text-white rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          Add Question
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
            value={filterLesson}
            onChange={(e) => setFilterLesson(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Lessons</option>
            {lessons.map(lesson => (
              <option key={lesson.id} value={lesson.lessonId}>{lesson.title}</option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Types</option>
            <option value="multipleChoice">Multiple Choice</option>
            <option value="translation">Translation</option>
            <option value="listening">Listening</option>
            <option value="matching">Matching</option>
            <option value="sentenceBuilder">Sentence Builder</option>
          </select>

          {(filterLesson || filterType) && (
            <button
              onClick={() => {
                setFilterLesson('');
                setFilterType('');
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
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading questions...</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredExercises.map((exercise, index) => (
            <motion.div
              key={exercise.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.02 }}
              className="glass rounded-xl p-5 hover:shadow-xl transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center font-bold text-white text-sm">
                      {exercise.sequence}
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(exercise.type)}`}>
                      {getTypeLabel(exercise.type)}
                    </span>
                  </div>
                  
                  <h3 className="font-bold text-gray-900 mb-2">{exercise.prompt}</h3>
                  
                  {exercise.options && exercise.options.length > 0 && (
                    <div className="mt-3 space-y-1">
                      {exercise.options.map((option, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                          <span className={`w-6 h-6 rounded flex items-center justify-center text-xs ${
                            i === exercise.answerData.correctIndex 
                              ? 'bg-green-500 text-white font-bold' 
                              : 'bg-gray-200 text-gray-600'
                          }`}>
                            {String.fromCharCode(65 + i)}
                          </span>
                          {option}
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-gray-500 mt-3">
                    📚 {getLessonTitle(exercise.lessonId)}
                  </p>
                </div>

                <button
                  onClick={() => handleEdit(exercise)}
                  className="p-2 hover:bg-white rounded-lg transition-colors"
                >
                  <Edit2 size={18} className="text-gray-600" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {filteredExercises.length === 0 && !loading && (
        <div className="glass rounded-2xl p-12 text-center">
          <HelpCircle size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">
            {filterLesson || filterType ? 'No questions found with current filters' : 'No questions yet'}
          </p>
          <p className="text-gray-400 text-sm mt-2">
            {filterLesson || filterType 
              ? 'Try different filter options or create a new question' 
              : 'Click "Add Question" to create your first question'}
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
              {editingId ? 'Edit Question' : 'Add New Question'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lesson *
                </label>
                <select
                  required
                  value={formData.lessonId}
                  onChange={(e) => setFormData({ ...formData, lessonId: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a lesson</option>
                  {lessons.map(lesson => (
                    <option key={lesson.id} value={lesson.lessonId}>{lesson.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Question Type *
                </label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as Exercise['type'] })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="multipleChoice">Multiple Choice</option>
                  <option value="translation">Translation</option>
                  <option value="listening">Listening</option>
                  <option value="matching">Matching</option>
                  <option value="sentenceBuilder">Sentence Builder</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Question Prompt *
                </label>
                <textarea
                  required
                  value={formData.prompt}
                  onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                  placeholder="e.g., How do you say 'Hello' in Amharic?"
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              {formData.type === 'multipleChoice' && (
                <>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Answer Options *
                    </label>
                    {formData.options.map((option, index) => (
                      <input
                        key={index}
                        type="text"
                        required
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...formData.options];
                          newOptions[index] = e.target.value;
                          setFormData({ ...formData, options: newOptions });
                        }}
                        placeholder={`Option ${index + 1}`}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Correct Answer *
                    </label>
                    <select
                      required
                      value={formData.correctAnswer}
                      onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select the correct answer</option>
                      {formData.options.filter(o => o.trim()).map((option, index) => (
                        <option key={index} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {formData.type !== 'multipleChoice' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Correct Answer *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.correctAnswer}
                    onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                    placeholder="Enter the correct answer"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              )}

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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Order within the lesson</p>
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
