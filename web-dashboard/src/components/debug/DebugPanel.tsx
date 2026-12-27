import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuthStore } from '../../store/authStore';

export default function DebugPanel() {
  const user = useAuthStore((state) => state.user);
  const userRole = useAuthStore((state) => state.userRole);
  const [roleData, setRoleData] = useState<any>(null);
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    if (user) {
      checkUserRole();
    }
  }, [user]);

  const checkUserRole = async () => {
    if (!user) return;
    
    try {
      const roleDoc = await getDoc(doc(db, 'adminRoles', user.uid));
      if (roleDoc.exists()) {
        setRoleData(roleDoc.data());
      } else {
        setRoleData({ error: 'No admin role found' });
      }
    } catch (error) {
      setRoleData({ error: (error as Error).message });
    }
  };

  if (!showDebug) {
    return (
      <button
        onClick={() => setShowDebug(true)}
        className="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg text-sm shadow-lg hover:bg-gray-700 z-50"
      >
        🐛 Debug Info
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-gray-300 rounded-xl shadow-2xl p-4 max-w-md z-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-gray-900">Debug Info</h3>
        <button
          onClick={() => setShowDebug(false)}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>

      <div className="space-y-2 text-xs">
        <div className="bg-gray-50 p-2 rounded">
          <strong>User:</strong> {user ? user.email : '❌ Not signed in'}
        </div>
        <div className="bg-gray-50 p-2 rounded">
          <strong>UID:</strong> {user ? user.uid : 'N/A'}
        </div>
        <div className="bg-gray-50 p-2 rounded">
          <strong>Role (from store):</strong> {userRole || '❌ No role'}
        </div>
        
        {roleData && (
          <div className="bg-blue-50 p-2 rounded border border-blue-200">
            <strong>Role (from Firebase):</strong>
            <pre className="mt-1 text-xs overflow-auto max-h-32">
              {JSON.stringify(roleData, null, 2)}
            </pre>
          </div>
        )}

        {roleData?.error && (
          <div className="bg-red-50 p-2 rounded border border-red-200 text-red-700">
            <strong>Error:</strong> {roleData.error}
          </div>
        )}

        {roleData && !roleData.error && (
          <>
            {roleData.isActive === undefined && (
              <div className="bg-yellow-50 p-2 rounded border border-yellow-200 text-yellow-700">
                ⚠️ <strong>isActive</strong> is undefined! Should be true/false
              </div>
            )}
            {!roleData.isActive && (
              <div className="bg-red-50 p-2 rounded border border-red-200 text-red-700">
                ❌ Account is <strong>inactive</strong>
              </div>
            )}
            {roleData.roleName !== 'superAdmin' && roleData.roleName !== 'contentManager' && (
              <div className="bg-yellow-50 p-2 rounded border border-yellow-200 text-yellow-700">
                ⚠️ Invalid role: {roleData.roleName}
              </div>
            )}
          </>
        )}

        <div className="pt-2 mt-2 border-t border-gray-200">
          <button
            onClick={() => window.open('https://console.firebase.google.com', '_blank')}
            className="text-blue-600 hover:underline text-xs"
          >
            → Open Firebase Console
          </button>
        </div>
      </div>
    </div>
  );
}
