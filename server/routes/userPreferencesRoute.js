import express from 'express';
import {
    getPreferences,
    updatePreferences,
    changePassword,
    changeEmail,
    changePhone,
    deleteAccount,
    raiseComplaint,
    contactSupport
} from '../controllers/userPreferencesController.js';
import authUser from '../middlewares/authUser.js';

const preferencesRouter = express.Router();

preferencesRouter.post('/get', authUser, getPreferences);
preferencesRouter.post('/update', authUser, updatePreferences);
preferencesRouter.post('/change-password', authUser, changePassword);
preferencesRouter.post('/change-email', authUser, changeEmail);
preferencesRouter.post('/change-phone', authUser, changePhone);
preferencesRouter.post('/delete-account', authUser, deleteAccount);
preferencesRouter.post('/raise-complaint', authUser, raiseComplaint);
preferencesRouter.post('/contact-support', authUser, contactSupport);

export default preferencesRouter;
