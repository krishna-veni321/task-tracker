const express =
require("express");

const router =
express.Router();

const auth =
require(
 "../middleware/auth"
);

const rbac =
require(
 "../middleware/rbac"
);

const taskController =
require(
 "../controllers/task.controller"
);

router.post(
 "/",
 auth,
 rbac(
   "ADMIN",
   "MANAGER"
 ),
 taskController.createTask
);

router.get(
 "/",
 auth,
 taskController.getTasks
);

router.get(
 "/:id",
 auth,
 taskController.getTask
);

router.put(
 "/:id",
 auth,
 rbac(
   "ADMIN",
   "MANAGER"
 ),
 taskController.updateTask
);
router.put(
 "/:id",
 auth,
 rbac(
   "ADMIN",
   "MANAGER"
 ),
 taskController.updateTask
);

router.delete(
 "/:id",
 auth,
 rbac("ADMIN"),
 taskController.deleteTask
);

router.patch(
 "/:id/status",
 auth,
 taskController.updateStatus
);

module.exports =
router;