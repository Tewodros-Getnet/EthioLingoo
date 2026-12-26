import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, updateDoc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { motion } from 'framer-motion';

interface AccessRequest {
  id: string;
  userId: string;
  name: string;
  email: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: any;
}

export default function PendingRequestsPage() {
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const loadRequests = async () => {
    try {
      const q = query(
        collection(db, 'accessRequests'),
        where('status', '==', 'pending')
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as AccessRequest[];
      setRequests(data);
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleApprove = async (request: AccessRequest) => {
    if (!confirm(`Approve ${request.name} as a Content Manager?`)) return;
    
    setProcessing(request.id);
    try {
      // Create adminRoles document
      await setDoc(doc(db, 'adminRoles', request.userId), {
        roleName: 'contentManager',
        isActive: true,
        createdAt: serverTimestamp(),
        createdBy: 'admin', // You can get current user's uid here
        email: request.email,
        name: request.name,
      });

      // Update request status
      await updateDoc(doc(db, 'accessRequests', request.id), {
        status: 'approved',
        approvedAt: serverTimestamp(),
      });

      // Remove from local state
      setRequests(requests.filter(r => r.id !== request.id));
      
      alert(`${request.name} has been approved! They can now sign in.`);
    } catch (error) {
      console.error('Error approving request:', error);
      alert('Failed to approve request. Please try again.');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (request: AccessRequest) => {
    const reason = prompt(`Reject ${request.name}? Enter reason (optional):`);
    if (reason === null) return; // User cancelled
    
    setProcessing(request.id);
    try {
      // Update request status
      await updateDoc(doc(db, 'accessRequests', request.id), {
        status: 'rejected',
        rejectedAt: serverTimestamp(),
        rejectionReason: reason || 'No reason provided',
      });

      // Remove from local state
      setRequests(requests.filter(r => r.id !== request.id));
      
      alert(`Request from ${request.name} has been rejected.`);
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Failed to reject request. Please try again.');
    } finally {
      setProcessing(null);
    }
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Pending Access Requests</h1>
        <p className="text-gray-600 mt-2">Review and approve content creator applications</p>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No pending requests</h3>
          <p className="text-gray-500">All access requests have been reviewed.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <motion.div
              key={request.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center text-white font-bold text-lg">
                      {request.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{request.name}</h3>
                      <p className="text-sm text-gray-500">{request.email}</p>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">Reason for joining:</p>
                    <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                      {request.reason}
                    </p>
                  </div>

                  <div className="text-xs text-gray-400">
                    Requested: {request.requestedAt?.toDate?.()?.toLocaleDateString() || 'Recently'}
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleApprove(request)}
                    disabled={processing === request.id}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                  >
                    {processing === request.id ? 'Processing...' : 'Approve'}
                  </button>
                  <button
                    onClick={() => handleReject(request)}
                    disabled={processing === request.id}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
