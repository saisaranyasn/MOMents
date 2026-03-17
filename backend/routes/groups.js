const express = require('express');
const Group = require('../models/Group.js');
const auth = require('../middleware/auth.js');

const router = express.Router();

// Get all groups
router.get('/', async (req, res) => {
  try {
    const groups = await Group.find({ isActive: true })
      .populate('admin', 'name email avatar')
      .populate('members', 'name email avatar')
      .sort({ lastActivity: -1 });
    res.json(groups);
  } catch (error) {
    console.error('Error fetching groups:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single group with messages
router.get('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('admin', 'name email avatar')
      .populate('members', 'name email avatar')
      .populate('messages.sender', 'name email avatar');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if user is member
    const isMember = group.members.some(member => 
      member._id.toString() === req.user.userId
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Not a member of this group' });
    }

    res.json(group);
  } catch (error) {
    console.error('Error fetching group:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a group
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, location, category, image } = req.body;
    
    const group = new Group({
      name,
      description,
      location,
      category,
      image: image || '',
      admin: req.user.userId,
      members: [req.user.userId]
    });
    
    await group.save();
    await group.populate('admin', 'name email avatar');
    await group.populate('members', 'name email avatar');
    
    res.status(201).json(group);
  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Join a group
router.post('/:id/join', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (group.members.includes(req.user.userId)) {
      return res.status(400).json({ message: 'Already a member' });
    }
    
    group.members.push(req.user.userId);
    await group.save();
    await group.populate('admin', 'name email avatar');
    await group.populate('members', 'name email avatar');
    
    res.json(group);
  } catch (error) {
    console.error('Error joining group:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Leave a group
router.post('/:id/leave', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.members.includes(req.user.userId)) {
      return res.status(400).json({ message: 'Not a member' });
    }

    // If admin is leaving, delete the group
    if (group.admin.toString() === req.user.userId) {
      group.isActive = false;
      await group.save();
    } else {
      group.members = group.members.filter(member => 
        member.toString() !== req.user.userId
      );
      await group.save();
      await group.populate('admin', 'name email avatar');
      await group.populate('members', 'name email avatar');
    }
    
    res.json(group);
  } catch (error) {
    console.error('Error leaving group:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send message to group
router.post('/:id/messages', auth, async (req, res) => {
  try {
    const { content } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.members.includes(req.user.userId)) {
      return res.status(403).json({ message: 'Not a member of this group' });
    }

    const message = {
      sender: req.user.userId,
      content,
      timestamp: new Date()
    };

    group.messages.push(message);
    group.lastActivity = new Date();
    await group.save();

    // Populate the sender info for the new message
    await group.populate('messages.sender', 'name email avatar');

    const newMessage = group.messages[group.messages.length - 1];
    
    // Emit real-time message via WebSocket
    const io = req.app.get('io');
    if (io) {
      io.to(req.params.id).emit('new_message', newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get group messages
router.get('/:id/messages', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('messages.sender', 'name email avatar');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.members.includes(req.user.userId)) {
      return res.status(403).json({ message: 'Not a member of this group' });
    }

    res.json(group.messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;