const express = require("express");

const app = express();
app.use(express.json());

let logs = [];

app.post("/logs", (req, res) => {
  logs.push(req.body);
  if (logs.length > 10) logs.shift();
  console.log("Received log:", req.body);
  res.status(202).send();
});

app.get("/logs", (req, res) => {
  res.json(logs);
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.listen(8080, () => {
  console.log("Log aggregator running");
});