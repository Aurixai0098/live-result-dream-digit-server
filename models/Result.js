import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema({
  date: {
    type: String,
    required: true,
    index: true
  },
  numbers: {
    index1: { type: String, default: 'WAIT' },
    index2: { type: String, default: 'WAIT' },
    index3: { type: String, default: 'WAIT' },
    index4: { type: String, default: 'WAIT' }
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound index for faster queries
resultSchema.index({ date: 1 });

const Result = mongoose.model('Result', resultSchema);

export default Result;