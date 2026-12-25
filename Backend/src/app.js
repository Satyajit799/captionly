const express = require("express");
const cors = require("cors");
const captionRoutes = require("./router/captionGeneration.route");
const { handleErrors } = require("./middleware/caption.middleware");

const app = express();

app.use(cors()); // in production: cors({ origin: "https://your-site.com" })
app.use(express.json());

app.use("/api/caption", captionRoutes);

app.use(handleErrors);

module.exports = app;