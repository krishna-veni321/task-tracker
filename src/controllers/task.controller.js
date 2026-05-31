const Task = require("../models/Task");
const transitions = require("../utils/taskTransitions");
const redisClient = require("../config/redis");
/**
 * Create Task
 */

exports.createTask =
  async (req, res) => {

    const task =
      await Task.create({

        ...req.body,

        createdBy:
          req.user.id
      });

    // CLEAR CACHE
    await redisClient.del(
      `tasks:${task.assignee}`
    );

    res.status(201).json({
      status: 201,
      message:
        "Task created successfully",
      data: task
    });
  };

exports.getTasks = async (req, res) => {

  const {
    page = 1,
    limit = 10,
    status,
    priority,
    assignee
  } = req.query;

  const cacheKey =
    `tasks:${assignee || "all"}`;

  // CHECK CACHE FIRST
  const cached =
    await redisClient.get(cacheKey);

  if (cached) {

    console.log("Serving from Redis");

    return res.json(
      JSON.parse(cached)
    );
  }

  const query = {};

  if (status) {
    query.status = status;
  }

  if (priority) {
    query.priority = priority;
  }

  if (assignee) {
    query.assignee = assignee;
  }

  const tasks =
    await Task.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit));

  const total =
    await Task.countDocuments(query);

  const response = {
    page: Number(page),
    total,
    tasks
  };

  // STORE IN REDIS
  await redisClient.set(
    cacheKey,
    JSON.stringify(response),
    {
      EX: 60
    }
  );

  res.json(response);
};

/**
 * Get All Tasks
 */
exports.getTask =
  async (req, res) => {

    const task =
      await Task.findById(
        req.params.id
      )
        .populate(
          "assignee",
          "name email"
        );

    if (!task) {

      return res.status(404)
        .json({
          status: 404,
          code:
            "TASK_NOT_FOUND",
          message:
            "Task not found"
        });
    }

    res.json(task);
  };

/**
 * Get Task By ID
 */
exports.getTask =
  async (req, res) => {

    const task =
      await Task.findById(
        req.params.id
      )
        .populate(
          "assignee",
          "name email"
        );

    if (!task) {

      return res.status(404)
        .json({
          status: 404,
          code:
            "TASK_NOT_FOUND",
          message:
            "Task not found"
        });
    }

    res.json(task);
  };

/**
 * Update Task
 */
exports.updateTask =
  async (req, res) => {

    const task =
      await Task.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );

    await redisClient.del(
      `tasks:${task.assignee}`
    );

    res.json(task);
  };

/**
 * Delete Task
 */
exports.deleteTask =
  async (req, res) => {

    const task =
      await Task.findById(
        req.params.id
      );

    await Task.findByIdAndDelete(
      req.params.id
    );

    await redisClient.del(
      `tasks:${task.assignee}`
    );

    res.json({
      status: 200,
      message:
        "Task deleted successfully"
    });
  };

/**
 * Update Status
 */

exports.updateStatus = async (req, res) => {

  const task = await Task.findById(
    req.params.id
  );

  if (!task) {
    return res.status(404).json({
      status: 404,
      code: "TASK_NOT_FOUND",
      message: "Task not found"
    });
  }

  const userId = req.user.id;
  const role = req.user.role;

  const isAssignee =
    task.assignee &&
    task.assignee.toString() === userId;

  if (
    !isAssignee &&
    role !== "MANAGER" &&
    role !== "ADMIN"
  ) {
    return res.status(403).json({
      status: 403,
      code: "FORBIDDEN",
      message:
        "Only assignee or manager can update status"
    });
  }

  const nextStatus =
    req.body.status;

  const allowed =
    transitions[task.status];

  if (
    !allowed.includes(nextStatus)
  ) {
    return res.status(400).json({
      status: 400,
      code: "INVALID_TRANSITION",
      message:
        "Invalid status transition"
    });
  }

  task.status = nextStatus;

  await task.save();

  await redisClient.del(
    `tasks:${task.assignee}`
  );
  res.json(task);
};