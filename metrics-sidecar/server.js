const express = require("express");
const axios = require("axios");

const app = express();

const APP_METRICS_URL = process.env.APP_METRICS_URL;
const SERVICE_NAME = process.env.SERVICE_NAME;
const ENVIRONMENT = process.env.ENVIRONMENT;
const PORT = process.env.PORT || 9100;

let enrichedMetrics = "";

async function scrape() {
  try {
    const response = await axios.get(APP_METRICS_URL);
    const lines = response.data.split("\n");

    enrichedMetrics = lines
      .map((line) => {
        if (line.startsWith("#") || line.trim() === "") return line;
        if (line.includes("{")) {
          return line.replace(
            "{",
            `{service_name="${SERVICE_NAME}",environment="${ENVIRONMENT}",`
          );
        } else {
          const parts = line.split(" ");
          return `${parts[0]}{service_name="${SERVICE_NAME}",environment="${ENVIRONMENT}"} ${parts[1]}`;
        }
      })
      .join("\n");
  } catch (err) {
    console.error("Scrape error:", err.message);
  }
}

setInterval(scrape, 15000);
scrape();

app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.get("/metrics", (req, res) => {
  res.set("Content-Type", "text/plain");
  res.send(enrichedMetrics);
});

app.listen(PORT, () => {
  console.log("Metrics sidecar running");
});