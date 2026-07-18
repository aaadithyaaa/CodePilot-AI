const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { DEFAULT_SETTINGS } = require('../utils/settings');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    avatarInitials: { type: String, default: '' },
    bio: { type: String, default: '' },
    settings: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: DEFAULT_SETTINGS.theme },
      emailNotifications: { type: Boolean, default: DEFAULT_SETTINGS.emailNotifications },
      language: { type: String, enum: ['English', 'Spanish', 'French'], default: DEFAULT_SETTINGS.language },
      privacy: { type: String, enum: ['standard', 'enhanced', 'strict'], default: DEFAULT_SETTINGS.privacy },
      accent: { type: String, enum: ['indigo', 'emerald', 'slate', 'rose'], default: DEFAULT_SETTINGS.accent },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.settings || typeof this.settings !== 'object') {
    this.settings = {};
  }

  this.settings = {
    ...DEFAULT_SETTINGS,
    ...(this.settings || {}),
  };

  if (!this.isModified('password')) {
    if (!this.avatarInitials) {
      this.avatarInitials = this.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
    }
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  if (!this.avatarInitials) {
    this.avatarInitials = this.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    avatarInitials: this.avatarInitials,
    bio: this.bio,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(this.settings || {}),
    },
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
