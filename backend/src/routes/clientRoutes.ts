import express from 'express';
import {
  createClient,
  getAllClients,
  getClientById,
  updateClient,
  deleteClient,
  addDSC,
  updateDSC,
  getExpiringDSCs,
  addLicense,
  updateLicense,
  getExpiringLicenses,
  addPortal,
  updatePortal,
  getPortalPassword,
  addDocument,
  deleteDocument,
  checkOutDocument,
  checkInDocument,
  exportClients,
} from '../controllers/clientController';
import { getTasksByClient } from '../controllers/taskController';
import { protect, restrictTo } from '../middleware/auth';
import { uploadDocument } from '../middleware/upload';

const router = express.Router();

// Protect all routes
router.use(protect);

// Main CRUD routes
router
  .route('/')
  .get(getAllClients)
  .post(restrictTo('admin', 'partner', 'manager'), createClient);

// Export route
router.get('/export', exportClients);

// DSC routes
router.get('/dsc/expiring', getExpiringDSCs);
router.post('/:id/dsc', addDSC);
router.put('/:id/dsc/:dscId', updateDSC);

// License routes
router.get('/licenses/expiring', getExpiringLicenses);
router.post('/:id/licenses', addLicense);
router.put('/:id/licenses/:licenseId', updateLicense);

// Portal routes
router.post('/:id/portals', addPortal);
router.put('/:id/portals/:portalId', updatePortal);
router.get(
  '/:id/portals/:portalId/password',
  restrictTo('admin', 'partner', 'manager'),
  getPortalPassword
);

// Document routes
router.post('/:id/documents', uploadDocument, addDocument);
router.delete('/:id/documents/:documentId', deleteDocument);
router.post('/:id/documents/:documentId/checkout', checkOutDocument);
router.post('/:id/documents/:documentId/checkin', checkInDocument);

// Tasks routes
router.get('/:clientId/tasks', getTasksByClient);

// Single client routes (must be last to avoid conflicts)
router
  .route('/:id')
  .get(getClientById)
  .put(restrictTo('admin', 'partner', 'manager'), updateClient)
  .delete(restrictTo('admin', 'partner'), deleteClient);

export default router;
