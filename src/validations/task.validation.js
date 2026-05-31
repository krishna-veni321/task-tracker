const Joi = require("joi");

exports.createTaskSchema =
  Joi.object({

    title:
      Joi.string()
      .required(),

    description:
      Joi.string()
      .allow(""),

    priority:
      Joi.string().valid(
        "LOW",
        "MEDIUM",
        "HIGH"
      ),

    assignee:
      Joi.string()
      .required(),

    dueDate:
      Joi.date()
      .greater("now")
      .required()
});