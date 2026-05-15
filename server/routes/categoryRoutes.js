import express from 'express';
import Category from '../models/Category.js';  
import Product from '../models/Product.js';
import Dealer from '../models/Dealer.js';
import User from '../models/User.js';
import upload from '../middlewares/upload.js';
import fs from 'fs';
const router = express.Router();

router.post('/add', upload.single('image'), async (req, res) => {
  try {
    const { name } = req.body;
    const image = req.file?.path;

    if (!image) return res.status(400).json({ success: false, message: "Image is required" });

    const category = new Category({ name, image });
    await category.save();
    res.status(201).json({ success: true, message: 'Category added successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/get', async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const updatedCategories = categories.map(cat => {
      const imagePath = cat.image?.replace(/^.*?uploads[\\/]/, 'uploads/'); 
      return {
        ...cat._doc,
        imageUrl: imagePath ? `${baseUrl}/${imagePath.replace(/\\/g, '/')}` : null,
      };
    });

    res.json({ success: true, categories: updatedCategories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/list', async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/edit/:id', upload.single('image'), async (req, res) => {
  try {
    const { name } = req.body;
    const image = req.file?.path;

    const existingCategory = await Category.findById(req.params.id);
    if (!existingCategory) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    if (image && existingCategory.image) {
      fs.unlink(existingCategory.image, (err) => {
        if (err) return;
      });
    }

    existingCategory.name = name || existingCategory.name;
    if (image) existingCategory.image = image;

    await existingCategory.save();
    res.json({ success: true, message: 'Category updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/delete/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const categoryName = category.name;

    if (category.image) {
      fs.unlink(category.image, (err) => {
        if (err) return;
      });
    }

    await Product.deleteMany({ category: categoryName });

    await Dealer.updateMany(
      { interestedCategories: categoryName },
      { $pull: { interestedCategories: categoryName } }
    );

    await Category.findByIdAndDelete(req.params.id);
    
    res.json({ success: true, message: 'Category and all related data deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/dealer-add', upload.single('image'), async (req, res) => {
  try {
    const { name } = req.body;
    const image = req.file?.path;
    const dealerId = req.body.dealerId;

    if (!image) return res.status(400).json({ success: false, message: "Image is required" });

    const category = new Category({ name, image, dealerId, status: 'pending' });
    await category.save();
    res.status(201).json({ success: true, message: 'Category submitted for approval' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/dealer-categories', async (req, res) => {
  try {
    const dealerId = req.body.dealerId;
    const categories = await Category.find({dealerId}).sort({ createdAt: -1 });

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const updatedCategories = categories.map(cat => {
      const imagePath = cat.image?.replace(/^.*?uploads[\\/]/, 'uploads/');
      return {
        ...cat._doc,
        imageUrl: imagePath ? `${baseUrl}/${imagePath.replace(/\\/g, '/')}` : null,
      };
    });

    res.json({ success: true, categories: updatedCategories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/dealer-edit/:id', upload.single('image'), async (req, res) => {
  try {
    const { name } = req.body;
    const image = req.file?.path;

    const existingCategory = await Category.findById(req.params.id);
    if (!existingCategory) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    if (image && existingCategory.image) {
      fs.unlink(existingCategory.image, (err) => {
        if (err) return;
      });
    }

    existingCategory.name = name || existingCategory.name;
    if (image) existingCategory.image = image;

    await existingCategory.save();
    res.json({ success: true, message: 'Category updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/dealer-delete/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    if (category.image) {
      fs.unlink(category.image, (err) => {
        if (err) return;
      });
    }

    await Category.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/approved', async (req, res) => {
  try {
    const categories = await Category.find({status: 'approved'}).sort({ createdAt: -1 });

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const updatedCategories = categories.map(cat => {
      const imagePath = cat.image?.replace(/^.*?uploads[\\/]/, 'uploads/');
      return {
        ...cat._doc,
        imageUrl: imagePath ? `${baseUrl}/${imagePath.replace(/\\/g, '/')}` : null,
      };
    });

    res.json({ success: true, categories: updatedCategories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/pending-categories', async (req, res) => {
  try {
    const categories = await Category.find({status: 'pending'}).sort({ createdAt: -1 });

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const updatedCategories = categories.map(cat => {
      const imagePath = cat.image?.replace(/^.*?uploads[\\/]/, 'uploads/');
      return {
        ...cat._doc,
        imageUrl: imagePath ? `${baseUrl}/${imagePath.replace(/\\/g, '/')}` : null,
      };
    });

    res.json({ success: true, categories: updatedCategories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/approve-category', async (req, res) => {
  try {
    const { categoryId } = req.body;
    await Category.findByIdAndUpdate(categoryId, {status: 'approved'});
    res.json({ success: true, message: 'Category approved successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/reject-category', async (req, res) => {
  try {
    const { categoryId, reason } = req.body;
    await Category.findByIdAndUpdate(categoryId, {status: 'rejected'});
    res.json({ success: true, message: 'Category rejected successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
