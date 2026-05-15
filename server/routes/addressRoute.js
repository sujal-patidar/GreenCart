import express from 'express';
import authUser from '../middlewares/authUser.js';
import { addAddress, getAddress, deleteAddress, updateAddress, setDefaultAddress } from '../controllers/addressController.js';

const addressRouter = express.Router();

addressRouter.post('/add', authUser, addAddress);
addressRouter.get('/get', authUser, getAddress);
addressRouter.put('/update/:id', authUser, updateAddress);
addressRouter.delete('/delete/:id', authUser, deleteAddress);
addressRouter.post('/set-default/:id', authUser, setDefaultAddress);

export default addressRouter;
