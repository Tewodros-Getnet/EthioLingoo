import { db } from '../config/firebase';
import { AppError } from '../utils/AppError';
import { FieldValue } from 'firebase-admin/firestore';

export class ContentService {
  private readonly VALID_CONTENT_TYPES = ['lesson', 'unit', 'level'];

  /**
   * Submit content for admin review
   */
  async submitForReview(contentId: string, contentType: string, creatorId: string) {
    if (!this.VALID_CONTENT_TYPES.includes(contentType)) {
      throw new AppError('Invalid content type', 400);
    }

    const contentRef = db.collection(this.getCollectionName(contentType)).doc(contentId);
    const contentDoc = await contentRef.get();

    if (!contentDoc.exists) {
      throw new AppError('Content not found', 404);
    }

    const contentData = contentDoc.data()!;

    if (contentData.status === 'pending_review') {
      throw new AppError('Content already submitted for review', 400);
    }

    await contentRef.update({
      status: 'pending_review',
      submittedForReviewAt: FieldValue.serverTimestamp(),
      submittedBy: creatorId
    });
  }

  /**
   * Approve content (admin only)
   */
  async approveContent(contentId: string, contentType: string, adminId: string) {
    if (!this.VALID_CONTENT_TYPES.includes(contentType)) {
      throw new AppError('Invalid content type', 400);
    }

    const contentRef = db.collection(this.getCollectionName(contentType)).doc(contentId);
    const contentDoc = await contentRef.get();

    if (!contentDoc.exists) {
      throw new AppError('Content not found', 404);
    }

    await contentRef.update({
      status: 'published',
      approvedAt: FieldValue.serverTimestamp(),
      approvedBy: adminId
    });
  }

  /**
   * Reject content (admin only)
   */
  async rejectContent(contentId: string, contentType: string, adminId: string, reason: string) {
    if (!this.VALID_CONTENT_TYPES.includes(contentType)) {
      throw new AppError('Invalid content type', 400);
    }

    const contentRef = db.collection(this.getCollectionName(contentType)).doc(contentId);
    const contentDoc = await contentRef.get();

    if (!contentDoc.exists) {
      throw new AppError('Content not found', 404);
    }

    await contentRef.update({
      status: 'rejected',
      rejectedAt: FieldValue.serverTimestamp(),
      rejectedBy: adminId,
      rejectionReason: reason
    });
  }

  /**
   * Get all pending content
   */
  async getPendingContent(contentType?: string) {
    const collections = contentType 
      ? [this.getCollectionName(contentType)]
      : this.VALID_CONTENT_TYPES.map(type => this.getCollectionName(type));

    const results: any[] = [];

    for (const collectionName of collections) {
      const snapshot = await db
        .collection(collectionName)
        .where('status', '==', 'pending_review')
        .orderBy('submittedForReviewAt', 'desc')
        .get();

      snapshot.forEach(doc => {
        results.push({
          id: doc.id,
          type: collectionName.slice(0, -1), // Remove 's' from collection name
          ...doc.data()
        });
      });
    }

    return results;
  }

  private getCollectionName(contentType: string): string {
    return `${contentType}s`; // lesson -> lessons, unit -> units, etc.
  }
}
