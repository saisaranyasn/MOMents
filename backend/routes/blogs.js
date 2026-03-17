const express = require('express');
const Blog = require('../models/Blog.js');
const User = require('../models/User.js');
const auth = require('../middleware/auth.js');

const router = express.Router();

// Get all blogs
router.get('/', async (req, res) => {
  try {
    const blogs = await Blog.find()
      .populate('author', 'name')
      .sort({ createdAt: -1 });
    res.json(blogs);
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get featured blogs
router.get('/featured', async (req, res) => {
  try {
    const blogs = await Blog.find({ featured: true })
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(5);
    res.json(blogs);
  } catch (error) {
    console.error('Error fetching featured blogs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a blog (ALL USERS can create)
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, excerpt, category, tags, image } = req.body;
    
    // Validate required fields
    if (!title || !content) {
      return res.status(400).json({ 
        message: 'Title and content are required' 
      });
    }

    const blog = new Blog({
      title,
      content,
      excerpt: excerpt || content.substring(0, 150) + '...',
      category: category || 'parenting',
      tags: tags || [],
      image: image || '',
      featured: false, // Only admins can feature posts
      author: req.user.userId
    });
    
    await blog.save();
    await blog.populate('author', 'name');
    
    res.status(201).json(blog);
  } catch (error) {
    console.error('Error creating blog:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: error.errors 
      });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// Like a blog
router.post('/:id/like', auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const userId = req.user.userId;
    const likeIndex = blog.likes.indexOf(userId);
    
    if (likeIndex > -1) {
      blog.likes.splice(likeIndex, 1);
    } else {
      blog.likes.push(userId);
    }
    
    await blog.save();
    await blog.populate('author', 'name');
    res.json(blog);
  } catch (error) {
    console.error('Error liking blog:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add comment to blog
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { content } = req.body;
    const blog = await Blog.findById(req.params.id);
    
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    blog.comments.push({
      user: req.user.userId,
      content
    });
    
    await blog.save();
    await blog.populate('author', 'name')
              .populate('comments.user', 'name');
    
    res.json(blog);
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;