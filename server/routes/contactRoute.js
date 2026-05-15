import express from 'express';
import { submitContactForm, getAllContactQueries, getContactQueryById, updateContactStatus, trackContactQuery } from '../controllers/contactController.js';

const router = express.Router();

router.post('/submit', submitContactForm);

router.post('/track-query', trackContactQuery);

router.get('/admin/queries', getAllContactQueries);
router.get('/admin/queries/:id', getContactQueryById);
router.put('/admin/queries/:id', updateContactStatus);

export default router;
