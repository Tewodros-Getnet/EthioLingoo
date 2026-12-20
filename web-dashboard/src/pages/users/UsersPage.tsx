import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Users, Shield, UserCheck, Mail } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface AdminRole {
  id: string;
  userId: string;
  roleName: 'admin' | 'content_manager';
  assignedBy: string;
  assignedAt: any;
  isActive: boolean;
}

export default function UsersPage() {
  const { user: currentUser } = useAuthStore();
  const [adminRoles, setAdminRoles] = useState<AdminRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    roleName: 'content_manager' as 'admin' | 'content_manager',
  });

  useEffect(() => {
    loadAdminRoles();
  }, []);

  const loadAdminRoles = async () => {
    try {
      const rolesSnapshot = await getDocs(collection(db, 'adminRoles'));
      setAdminRoles(rolesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as AdminRole[]);
    } catch (error) {
      console.error('Failed to load admin roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email.trim()) {
      alert('Please enter a valid email address.');
      return;
    }

    // Check if role already exists
    const existingRole = adminRoles.find(
      r => r.userId === formData.email && r.roleName === formData.roleName && r.isActive
    );

    if (existingRole) {
      alert('This user already has the selected role.');
      return;
    }

    if (!confirm(`Assign ${formData.roleName} role to ${formData.email}?`)) return;

    setProcessing(true);
    try {
      await addDoc(collection(db, 'adminRoles'), {
        userId: formData.email, // In production, you'd look up the actual user ID from Firebase Auth
        roleName: formData.roleName,
        assignedBy: currentUser?.uid || 'unknown',
        assignedAt: serverTimestamp(),
        isActive: true,
      });

      // Create audit log
      await addDoc(collection(db, 'auditLogs'), {
        logId: `log_${Date.now()}`,
        actorId: currentUser?.uid,
        action: 'assign_role',
        targetId: formData.email,
        targetType: 'user',
        details: `Assigned ${formData.roleName} role`,
        timestamp: serverTimestamp(),
      });

      alert(`Role assigned successfully to ${formData.email}`);
      setShowModal(false);
      setFormData({ email: '', roleName: 'content_manager' });
      loadAdminRoles();
    } catch (error) {
      console.error('Failed to assign role:', error);
      alert('Failed to assign role. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const handleToggleRole = async (role: AdminRole) => {
    const action = role.isActive ? 'deactivate' : 'activate';
    if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} ${role.roleName} role for ${role.userId}?`)) return;

    setProcessing(true);
    try {
      const roleRef = doc(db, 'adminRoles', role.id);
      await updateDoc(roleRef, {
        isActive: !role.isActive,
        updatedAt: serverTimestamp(),
      });

      // Create audit log
      await addDoc(collection(db, 'auditLogs'), {
        logId: `log_${Date.now()}`,
        actorId: currentUser?.uid,
        action: `${action}_role`,
        targetId: role.userId,
        targetType: 'user',
        details: `${action.charAt(0).toUpperCase() + action.slice(1)}d ${role.roleName} role`,
        timestamp: serverTimestamp(),
      });

      loadAdminRoles();
    } catch (error) {
      console.error('Failed to toggle role:', error);
      alert('Failed to update role status.');
    } finally {
      setProcessing(false);
    }
  };

  const getRoleBadgeColor = (roleName: string) => {
    return roleName === 'admin' 
      ? 'bg-purple-100 text-purple-700 border-purple-200' 
      : 'bg-blue-100 text-blue-700 border-blue-200';
  };

  const getRoleIcon = (roleName: string) => {
    return roleName === 'admin' ? <Shield size={16} /> : <UserCheck size={16} />;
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 mt-1">Manage admin roles and permissions</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowModal(true)}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
        >
          <UserCheck size={20} />
          Assign Role
        </motion.button>
      </div>

      {loading ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-4">Loading users...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {adminRoles.map((role) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-xl p-5 hover:shadow-xl transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    role.roleName === 'admin' 
                      ? 'bg-gradient-to-br from-purple-400 to-purple-600' 
                      : 'bg-gradient-to-br from-blue-400 to-blue-600'
                  }`}>
                    <Users className="text-white" size={24} />
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-900">{role.userId}</h3>
                      {!role.isActive && (
                        <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${getRoleBadgeColor(role.roleName)}`}>
                        {getRoleIcon(role.roleName)}
                        {role.roleName === 'admin' ? 'Administrator' : 'Content Manager'}
                      </span>
                      <span className="text-xs text-gray-500">
                        Assigned {formatDate(role.assignedAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleRole(role)}
                  disabled={processing}
                  className={`px-4 py-2 rounded-lg transition-colors font-medium text-sm ${
                    role.isActive 
                      ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                      : 'bg-green-100 text-green-700 hover:bg-green-200'
                  } disabled:opacity-50`}
                >
                  {role.isActive ? 'Revoke' : 'Activate'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {adminRoles.length === 0 && !loading && (
        <div className="glass rounded-2xl p-12 text-center">
          <Users size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No admin roles assigned yet</p>
          <p className="text-gray-400 text-sm mt-2">Click "Assign Role" to give someone admin or content manager access</p>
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
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Assign Admin Role</h2>
            
            <form onSubmit={handleAssignRole} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="user@example.com"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  The user must already have an account in Firebase
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role *
                </label>
                <select
                  required
                  value={formData.roleName}
                  onChange={(e) => setFormData({ ...formData, roleName: e.target.value as 'admin' | 'content_manager' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="content_manager">Content Manager</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Content Manager:</strong> Can create and edit content, submit for review
                </p>
                <p className="text-sm text-blue-800 mt-2">
                  <strong>Administrator:</strong> All content manager permissions + approve/reject content + manage users
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormData({ email: '', roleName: 'content_manager' });
                  }}
                  disabled={processing}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                >
                  {processing ? 'Assigning...' : 'Assign Role'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
