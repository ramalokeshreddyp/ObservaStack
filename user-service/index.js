const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const serviceName = process.env.SERVICE_NAME || 'unknown-service';
const logDir = '/var/log/app';
const logFile = path.join(logDir, 'app.log');

// Ensure log directory exists
if (!fs.existsSync(logDir)){
    fs.mkdirSync(logDir, { recursive: true });
}

// Metrics
let requestCounter = 0;

// Middleware to parse JSON
app.use(express.json());

// Helper to write log
const writeLog = (level, message) => {
    const logEntry = JSON.stringify({
        level,
        message,
        timestamp: new Date().toISOString()
    });
    
    // Append to file
    fs.appendFile(logFile, logEntry + '\n', (err) => {
        if (err) console.error('Failed to write to log file:', err);
    });
    
    // Also print to stdout for Docker logs
    console.log(logEntry);
};

// Request logging middleware
app.use((req, res, next) => {
    requestCounter++;
    writeLog('info', `Received ${req.method} request for ${req.url}`);
    next();
});

app.get('/', (req, res) => {
    res.json({ message: `Hello from ${serviceName}!` });
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy' });
});

app.get('/metrics', (req, res) => {
    let prometheusMetrics = '';
    prometheusMetrics += '# HELP http_requests_total The total number of HTTP requests.\n';
    prometheusMetrics += '# TYPE http_requests_total counter\n';
    prometheusMetrics += `http_requests_total{method="GET",path="/health"} ${requestCounter}\n`;
    prometheusMetrics += '# HELP service_up Whether the service is up.\n';
    prometheusMetrics += '# TYPE service_up gauge\n';
    prometheusMetrics += 'service_up 1\n';
    
    res.set('Content-Type', 'text/plain');
    res.send(prometheusMetrics);
});

app.listen(port, () => {
    console.log(`${serviceName} listening on port ${port}`);
    writeLog('info', `${serviceName} started on port ${port}`);
});
