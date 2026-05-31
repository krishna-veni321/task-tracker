require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const testRoutes = require("./routes/test.routes");
const taskRoutes = require("./routes/task.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(express.json());

connectDB();

app.use(
  "/api/auth",
  authRoutes
);

app.listen(
  process.env.PORT || 3000,
  () => {
    console.log(
      "Server running on port 3000"
    );
  }
);


app.use(
  "/api/test",
  testRoutes
);

app.use(
 "/api/tasks",
 taskRoutes
);

const errorHandler =
  require("./middleware/errorHandler");

app.use(errorHandler);