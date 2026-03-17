const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Test route to check if user routes are working
router.get('/test', (req, res) => {
  res.json({ message: 'User routes are working!' });
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    console.log('Fetching profile for user:', req.user.userId);
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile - CORRECTED VERSION
router.put('/profile', auth, async (req, res) => {
  try {
    console.log('=== UPDATE PROFILE REQUEST ===');
    console.log('User ID:', req.user.userId);
    console.log('Request body:', JSON.stringify(req.body, null, 2));

    const { name, bio, location, children, interests } = req.body;

    // Basic validation
    if (!name || name.trim() === '') {
      return res.status(400).json({ 
        success: false,
        message: 'Name is required' 
      });
    }

    // Find user first
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Update basic fields
    user.name = name.trim();

    // Ensure profile object exists
    if (!user.profile) {
      user.profile = {};
    }

    // Update profile fields
    if (bio !== undefined) user.profile.bio = bio;
    if (location !== undefined) user.profile.location = location;
    
    // Handle children
    if (children !== undefined) {
      user.profile.children = Array.isArray(children) 
        ? children.map(child => ({
            name: child.name || '',
            birthDate: child.birthDate || null,
            gender: child.gender || ''
          }))
        : [];
    }

    // Handle interests
    if (interests !== undefined) {
      user.profile.interests = Array.isArray(interests) 
        ? interests.filter(interest => interest && interest.trim() !== '')
        : [];
    }

    console.log('User before save:', JSON.stringify(user, null, 2));

    // Save user
    await user.save();
    
    // Fetch fresh user data without password
    const updatedUser = await User.findById(user._id).select('-password');
    
    console.log('=== PROFILE UPDATE SUCCESS ===');
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });

  } catch (error) {
    console.error('=== PROFILE UPDATE ERROR ===');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    
    let errorMessage = 'Error updating profile';
    
    if (error.name === 'ValidationError') {
      errorMessage = 'Validation error: ' + Object.values(error.errors).map(err => err.message).join(', ');
    }
    
    res.status(500).json({ 
      success: false,
      message: errorMessage
    });
  }
});

// POST route for backward compatibility
router.post('/profile', auth, async (req, res) => {
  try {
    console.log('POST: Update profile request');
    
    const { name, bio, location, children, interests } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ 
        success: false,
        message: 'Name is required' 
      });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    user.name = name.trim();
    
    if (!user.profile) user.profile = {};
    if (bio !== undefined) user.profile.bio = bio;
    if (location !== undefined) user.profile.location = location;
    
    if (children !== undefined) {
      user.profile.children = Array.isArray(children) 
        ? children.map(child => ({
            name: child.name || '',
            birthDate: child.birthDate || null,
            gender: child.gender || ''
          }))
        : [];
    }

    if (interests !== undefined) {
      user.profile.interests = Array.isArray(interests) 
        ? interests.filter(interest => interest && interest.trim() !== '')
        : [];
    }

    await user.save();
    const updatedUser = await User.findById(user._id).select('-password');
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });

  } catch (error) {
    console.error('POST Error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error updating profile: ' + error.message
    });
  }
});

module.exports = router;