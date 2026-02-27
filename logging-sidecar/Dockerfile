FROM python:3.10-alpine

WORKDIR /app

RUN pip install requests

COPY logging_sidecar.py .

CMD ["python", "logging_sidecar.py"]