// const mongoose = require("mongoose");

// const TaskSchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true
//     },

//     description: String,

//     priority: {
//       type: String,
//       enum: ["LOW", "MEDIUM", "HIGH"]
//     },

//     status: {
//       type: String,
//       enum: [
//         "TODO",
//         "IN_PROGRESS",
//         "IN_REVIEW",
//         "DONE",
//         "BLOCKED"
//       ],
//       default: "TODO"
//     },

//     assignee: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User"
//     },

//     dueDate: Date
//   },
//   {
//     timestamps: true
//   }
// );

// TaskSchema.index({ status: 1 });
// TaskSchema.index({ assignee: 1 });
// TaskSchema.index({ dueDate: 1 });
// TaskSchema.index({ assignee: 1, status: 1 });

// module.exports = mongoose.model("Task", TaskSchema);

const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: String,

    priority: {
      type: String,
      enum: [
        "LOW",
        "MEDIUM",
        "HIGH"
      ],
      default: "MEDIUM"
    },

    status: {
      type: String,
      enum: [
        "TODO",
        "IN_PROGRESS",
        "IN_REVIEW",
        "DONE",
        "BLOCKED"
      ],
      default: "TODO"
    },

    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    dueDate: Date,

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
);

TaskSchema.index({ status: 1 });
TaskSchema.index({ assignee: 1 });
TaskSchema.index({ dueDate: 1 });

TaskSchema.index({
  assignee: 1,
  status: 1
});

module.exports =
  mongoose.model(
    "Task",
    TaskSchema
  );