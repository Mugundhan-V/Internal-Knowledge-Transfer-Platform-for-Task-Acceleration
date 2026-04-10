const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true
  },

  commentedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

const assignmentSchema = new mongoose.Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  status: {
    type: String,
    enum: ["pending", "in-progress", "completed"],
    default: "pending"
  },

  comments: {
    type: [commentSchema],
    default: []
  }

});

const taskSchema = new mongoose.Schema(
{
  title: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  ktVideos: [
    {
      title: {
        type: String
      },
      url: {
        type: String
      }
    }
  ],

  assignments: {
    type: [assignmentSchema],
    default: []
  },

  dueDate: {
    type: Date
  }

},
{
  timestamps: true
}
);

module.exports = mongoose.model("Task", taskSchema);
