// ucitavanje mongoose modula
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

// definicija question modela
var QuestionSchema = new Schema({

  title: {
    type: String,
    required: true,
    trim: true
  },

  description: {
    type: String,
    required: true,
    trim: true
  },

  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  acceptedAnswerId: {
    type: Schema.Types.ObjectId,
    ref: 'Answer',
    default: null
  },
  // datum kreiranja
  createdAt: {
    type: Date,
    default: Date.now
  },
  // broj pregleda
  viewsCount: {
    type: Number,
    default: 0
  },
  // poslednji pregled
  lastViewedAt: {
    type: Date,
    default: null
  }
});

// export modela
module.exports = mongoose.model('Question', QuestionSchema);