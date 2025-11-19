require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const connectDB = require("./config/database");

const { swaggerUi, swaggerSpec } = require("./swagger");

const app = express();
app.use(cors());
app.use(bodyParser.json());

connectDB();

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/openapi.json", (req, res) => res.json(swaggerSpec));

app.use("/auth", require("./routes/auth"));
app.use("/profile", require("./routes/profile"));
app.use("/records", require("./routes/records"));
app.use("/appointments", require("./routes/appointments"));
app.use("/access", require("./routes/access"));
app.use("/audit", require("./routes/audit"));

app.listen(3000, () => {
  console.log("Backend running at http://localhost:3000");
  console.log("Swagger UI available at http://localhost:3000/docs");
});