const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const SERVICE_NAME = process.env.SERVICE_NAME || "service";

const logDir = "/var/log/app";
const logFile = path.join(logDir, "app.log");

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

let requestCount = 0;

function writeLog(level, message) {
  const logEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
  };
  fs.appendFileSync(logFile, JSON.stringify(logEntry) + "\n");
}

app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.get("/", (req, res) => {
  requestCount++;
  writeLog("info", `${SERVICE_NAME} root endpoint hit`);
  res.json({ message: `${SERVICE_NAME} running` });
});

app.get("/metrics", (req, res) => {
  res.set("Content-Type", "text/plain");
  res.send(`
# HELP http_requests_total Total HTTP requests
# TYPE http_requests_total counter
http_requests_total{service="${SERVICE_NAME}"} ${requestCount}
`);
});

app.listen(PORT, () => {
  writeLog("info", `${SERVICE_NAME} started on port ${PORT}`);
  console.log(`${SERVICE_NAME} running on port ${PORT}`);
});