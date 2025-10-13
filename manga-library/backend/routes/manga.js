const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Manga = require('../models/Manga'); 

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

router.get('/', async (req, res) => {
  try {
    const query = req.query.search ? { title: new RegExp(req.query.search, 'i') } : {};
    const manga = await Manga.find(query).sort({ createdAt: -1 });
    res.json(manga);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch manga' });
  }
});

router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { title, author, genre, summary } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const existing = await Manga.findOne({ title });
    if (existing) {
      return res.status(400).json({ error: 'Title must be unique' });
    }

    const newManga = new Manga({
      title,
      author,
      genre,
      summary,
      imageUrl,
    });

    await newManga.save();
    res.status(201).json(newManga);
  } catch (err) {
    console.error('Error adding manga:', err);
    res.status(500).json({ error: 'Error adding manga' });
  }
});

// DELETE manga
router.delete('/:id', async (req, res) => {
  try {
    await Manga.findByIdAndDelete(req.params.id);
    res.json({ message: 'Manga deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete manga' });
  }
});

module.exports = router;
