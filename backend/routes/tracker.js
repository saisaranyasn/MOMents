const express = require('express');
const Tracker = require('../models/Tracker.js');
const auth = require('../middleware/auth.js');

const router = express.Router();

// Get all tracker entries for user
router.get('/', auth, async (req, res) => {
  try {
    const entries = await Tracker.find({ user: req.user.userId })
      .sort({ date: -1 });
    res.json(entries);
  } catch (error) {
    console.error('Error fetching tracker entries:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add tracker entry
router.post('/', auth, async (req, res) => {
  try {
    const { child, type, data } = req.body;
    
    // Validate required fields
    if (!child || !type || !data) {
      return res.status(400).json({ message: 'Child, type, and data are required' });
    }

    // Validate type against enum
    const validTypes = ['feeding', 'sleeping', 'diaper', 'milestone', 'health', 'weight', 'pregnancy'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ message: 'Invalid activity type' });
    }

    const entry = new Tracker({
      user: req.user.userId,
      child,
      type,
      data,
      date: new Date() // Ensure current date
    });
    
    await entry.save();
    res.status(201).json(entry);
  } catch (error) {
    console.error('Error creating tracker entry:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete tracker entry
router.delete('/:id', auth, async (req, res) => {
  try {
    const entry = await Tracker.findOne({ 
      _id: req.params.id, 
      user: req.user.userId 
    });
    
    if (!entry) {
      return res.status(404).json({ message: 'Entry not found' });
    }
    
    await Tracker.findByIdAndDelete(req.params.id);
    res.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    console.error('Error deleting tracker entry:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tracker statistics - UPDATED VERSION
router.get('/stats', auth, async (req, res) => {
  try {
    // Get start of today and start of tomorrow
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Use Promise.all for parallel execution
    const [feedingStats, sleepStats, diaperStats, weightStats, pregnancyStats] = await Promise.all([
      // Feeding stats
      Tracker.aggregate([
        { 
          $match: { 
            user: req.user.userId, 
            type: 'feeding',
            date: { $gte: today, $lt: tomorrow }
          } 
        },
        { 
          $group: { 
            _id: null, 
            total: { $sum: 1 }, 
            totalAmount: { $sum: '$data.amount' } 
          } 
        }
      ]),
      
      // Sleep stats
      Tracker.aggregate([
        { 
          $match: { 
            user: req.user.userId, 
            type: 'sleeping',
            date: { $gte: today, $lt: tomorrow }
          } 
        },
        { 
          $group: { 
            _id: null, 
            total: { $sum: 1 }, 
            totalDuration: { $sum: '$data.duration' } 
          } 
        }
      ]),
      
      // Diaper stats
      Tracker.aggregate([
        { 
          $match: { 
            user: req.user.userId, 
            type: 'diaper',
            date: { $gte: today, $lt: tomorrow }
          } 
        },
        { 
          $group: { 
            _id: null, 
            total: { $sum: 1 } 
          } 
        }
      ]),
      
      // Weight stats - get latest weight entry
      Tracker.aggregate([
        { 
          $match: { 
            user: req.user.userId, 
            type: 'weight'
          } 
        },
        { 
          $sort: { date: -1 } 
        },
        { 
          $limit: 1 
        },
        { 
          $group: { 
            _id: null, 
            latestWeight: { $first: '$data.weight' },
            date: { $first: '$date' }
          } 
        }
      ]),
      
      // Pregnancy stats - get latest pregnancy entry
      Tracker.aggregate([
        { 
          $match: { 
            user: req.user.userId, 
            type: 'pregnancy'
          } 
        },
        { 
          $sort: { date: -1 } 
        },
        { 
          $limit: 1 
        },
        { 
          $group: { 
            _id: null, 
            latestWeek: { $first: '$data.week' },
            date: { $first: '$date' }
          } 
        }
      ])
    ]);

    res.json({
      feeding: feedingStats[0] || { total: 0, totalAmount: 0 },
      sleeping: sleepStats[0] || { total: 0, totalDuration: 0 },
      diaper: diaperStats[0] || { total: 0 },
      weight: weightStats[0] || { latestWeight: null, date: null },
      pregnancy: pregnancyStats[0] || { latestWeek: null, date: null }
    });
  } catch (error) {
    console.error('Error fetching tracker stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get weight history
router.get('/weight-history', auth, async (req, res) => {
  try {
    const weightEntries = await Tracker.find({ 
      user: req.user.userId, 
      type: 'weight' 
    })
      .sort({ date: -1 })
      .limit(10); // Get last 10 weight entries
    
    res.json(weightEntries);
  } catch (error) {
    console.error('Error fetching weight history:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pregnancy history
router.get('/pregnancy-history', auth, async (req, res) => {
  try {
    const pregnancyEntries = await Tracker.find({ 
      user: req.user.userId, 
      type: 'pregnancy' 
    })
      .sort({ date: -1 })
      .limit(10); // Get last 10 pregnancy entries
    
    res.json(pregnancyEntries);
  } catch (error) {
    console.error('Error fetching pregnancy history:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;