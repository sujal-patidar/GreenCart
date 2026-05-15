
import express from 'express';
import { createFeedbackOrComplain, checkFeedbackOrComplain, getAllFeedbacks, getAllComplains, updateComplainStatus, raiseComplaint, getComplainById, trackComplaint } from '../controllers/feedbackComplainController.js';

const router = express.Router();

router.post('/', createFeedbackOrComplain);
router.post('/raise-complaint', raiseComplaint);
router.post('/track-complaint', trackComplaint); 
router.get('/check', checkFeedbackOrComplain);
router.get('/admin/feedbacks', getAllFeedbacks);
router.get('/admin/complains', getAllComplains);
router.get('/admin/complains/:id', getComplainById);
router.put('/admin/complains/:id', updateComplainStatus);

export default router;
