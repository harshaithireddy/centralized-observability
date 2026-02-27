import os
import time
import json
import requests

LOG_FILE = "/var/log/app/app.log"
AGGREGATOR_URL = os.environ["LOG_AGGREGATOR_URL"]
SERVICE_NAME = os.environ["SERVICE_NAME"]
ENVIRONMENT = os.environ["ENVIRONMENT"]

def follow(file):
    file.seek(0, 2)
    while True:
        line = file.readline()
        if not line:
            time.sleep(1)
            continue
        yield line

with open(LOG_FILE, "r") as logfile:
    loglines = follow(logfile)
    for line in loglines:
        try:
            log = json.loads(line.strip())
            log["service_name"] = SERVICE_NAME
            log["environment"] = ENVIRONMENT
            requests.post(AGGREGATOR_URL, json=log)
        except Exception as e:
            print("Error:", e)