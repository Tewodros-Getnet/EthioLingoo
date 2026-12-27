import { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, setDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuthStore } from '../../store/authStore';
import { motion } from 'framer-motion';

interface User {
  uid: string;
  email: string;
  displayName?: string;
  createdAt?: any;
}

interface AdminRole {
  uid: string;
  roleName: 'superAdmin' | 'contentManager';
  isActive: boolean;
  email?: string;
  name?: string;
  createdAt?: any;
}

export default function UsersPage() {
  const [adminUsers, setAdminUsers] = useState<AdminRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const userRole = useAuthStore((state) => state.userRole);
  const currentUser = useAuthStore((state) => state.user);

  const isSuperAdmin = userRole === 'superAdmin';

  const loadUsers = async () => {
    try {
      // Load admin roles
      const rolesSnapshot = await getDocs(collection(db, 'adminRoles'));
      const roles = rolesSnapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      })) as AdminRole[];

      setAdminUsers(roles);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleActive = async (user: AdminRole) => {
    if (!isSuperAdmin) {
      alert('Only Super Admins can modify user status');
      return;
    }

    if (user.uid === currentUser?.uid) {
      alert('You cannot deactivate your own account');
      return;
    }

    const newStatus = !user.isActive;
    const action = newStatus ? 'activate' : 'deactivate';
    
    if (!confirm(`Are you sure you want to ${action} ${user.email}?`)) return;

    setProcessing(user.uid);
    try {
      await updateDoc(doc(db, 'adminRoles', user.uid), {
        isActive: newStatus
      });

      setAdminUsers(adminUsers.map(u => 
        u.uid === user.uid ? { ...u, isActive: newStatus } : u
      ));

      alert(`User ${action}d successfully`);
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user status');
    } finally {
      setProcessing(null);
    }
  };

  const handleChangeRole = async (user: AdminRole) => {
    if (!isSuperAdmin) {
      alert('Only Super Admins can change user roles');
      return;
    }

    if (user.uid === currentUser?.uid) {
      alert('You cannot change your own role');
      return;
    }

    const newRole = user.roleName === 'superAdmin' ? 'contentManager' : 'superAdmin';
    
    if (!confirm(`Change ${user.email}'s role to ${newRole}?`)) return;

    setProcessing(user.uid);
    try {
      await updateDoc(doc(db, 'adminRoles', user.uid), {
        roleName: newRole
      });

      setAdminUsers(adminUsers.map(u => 
        u.uid === user.uid ? { ...u, roleName: newRole } : u
      ));

      alert('Role updated successfully');
    } catch (error) {
      console.error('Error updating role:', error);
      alert('Failed to update role');
    } finally {
      setProcessing(null);
    }
  };

  const handleRemoveAccess = async (user: AdminRole) => {
    if (!isSuperAdmin) {
      alert('Only Super Admins can remove access');
      return;
    }

    if (user.uid === currentUser?.uid) {
      alert('You cannot remove your own access');
      return;
    }

    if (!confirm(`Remove dashboard access for ${user.email}? They will become a regular learner.`)) return;

    setProcessing(user.uid);
    try {
      await deleteDoc(doc(db, 'adminRoles', user.uid));

      setAdminUsers(adminUsers.filter(u => u.uid !== user.uid));

      alert('Access removed successfully');
    } catch (error) {
      console.error('Error removing access:', error);
      alert('Failed to remove access');
    } finally {
      setProcessing(null);
    }
  };

  const getRoleBadge = (role: string) => {
    if (role === 'superAdmin') {
      return (
        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
          Super Admin
        </span>
      );
    }
    return (
      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
        Content Manager
      </span>
    );
  };

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return (
        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
          Active
        </span>
      );
    }
    return (
      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
        Inactive
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-2">
            Manage dashboard access and roles
            {!isSuperAdmin && ' (Read-only view)'}
          </p>
        </div>
        
        <div className="text-sm text-gray-500">
          Total: {adminUsers.length} users
        </div>
      </div>

      {!isSuperAdmin && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            <strong>Note:</strong> You have read-only access. Only Super Admins can modify user roles and permissions.
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Joined
              </th>
              {isSuperAdmin && (
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {adminUsers.map((user) => (
              <motion.tr
                key={user.uid}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="hover:bg-gray-50"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-gradient-primary rounded-full flex items-center justify-center text-white font-bold">
                      {user.email?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {user.name || 'Unknown'}
                      </div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                      {user.uid === currentUser?.uid && (
                        <span className="text-xs text-primary-600 font-medium">(You)</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getRoleBadge(user.roleName)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(user.isActive)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.createdAt?.toDate?.()?.toLocaleDateString() || 'Unknown'}
                </td>
                {isSuperAdmin && (
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex gap-2 justify-end">
                      {user.uid !== currentUser?.uid && (
                        <>
                          <button
                            onClick={() => handleChangeRole(user)}
                            disabled={processing === user.uid}
                            className="text-primary-600 hover:text-primary-900 disabled:opacity-50"
                          >
                            {user.roleName === 'superAdmin' ? 'Demote' : 'Promote'}
                          </button>
                          <button
                            onClick={() => handleToggleActive(user)}
                            disabled={processing === user.uid}
                            className="text-yellow-600 hover:text-yellow-900 disabled:opacity-50"
                          >
                            {user.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleRemoveAccess(user)}
                            disabled={processing === user.uid}
                            className="text-red-600 hover:text-red-900 disabled:opacity-50"
                          >
                            Remove
                          </button>
                        </>
                      )}
                      {user.uid === currentUser?.uid && (
                        <span className="text-gray-400 italic">Cannot modify self</span>
                      )}
                    </div>
                  </td>
                )}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {adminUsers.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No users found
        </div>
      )}
    </div>
  );
}
