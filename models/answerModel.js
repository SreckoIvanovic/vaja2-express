var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var AnswerSchema = new Schema({

  content: {
    type: String,
    required: true,
    trim: true
  },

  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  questionId: {
    type: Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Answer', AnswerSchema);