const { Schema, model } = require('mongoose');

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  password: { type: String, required: true }
});

const medicineSchema = new Schema({
  name: { type: String, required: true, trim: true },
  dosage: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  time: { type: String, required: true, match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:MM'] },
  notes: { type: String, default: '', trim: true },
  status: { type: String, enum: ['Pending', 'Taken'], default: 'Pending' },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = { User: model('User', userSchema), Medicine: model('Medicine', medicineSchema) };
