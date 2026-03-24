const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  profile: {
    bio: {
      type: String,
      default: '',
      maxlength: [500, 'Bio cannot exceed 500 characters']
    },
    location: {
      type: String,
      default: '',
      maxlength: [100, 'Location cannot exceed 100 characters']
    },
    children: {
      type: [{
        name: {
          type: String,
          default: '',
          trim: true,
          maxlength: [50, 'Child name cannot exceed 50 characters']
        },
        birthDate: {
          type: Date,
          default: null,
          validate: {
            validator: function(date) {
              if (!date) return true; // Allow empty dates
              return date <= new Date();
            },
            message: 'Birth date cannot be in the future'
          }
        },
        gender: {
          type: String,
          enum: ['Male', 'Female', 'Other', ''],
          default: ''
        }
      }],
      default: [],
      validate: {
        validator: function(children) {
          return children.length <= 10; // Maximum 10 children
        },
        message: 'Cannot have more than 10 children'
      }
    },
    profilePicture: {
      type: String,
      default: ''
    },
    interests: {
      type: [{
        type: String,
        trim: true,
        maxlength: [30, 'Interest cannot exceed 30 characters']
      }],
      default: [],
      validate: {
        validator: function(interests) {
          return interests.length <= 20; // Maximum 20 interests
        },
        message: 'Cannot have more than 20 interests'
      }
    }
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date
}, {
  timestamps: true
});

// Add index for better performance
userSchema.index({ email: 1 });

// Ensure profile object exists when user is created
userSchema.pre('save', function(next) {
  if (!this.profile) {
    this.profile = {};
  }
  next();
});

module.exports = mongoose.model('User', userSchema);