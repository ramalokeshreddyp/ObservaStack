const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const serviceName = process.env.SERVICE_NAME || 'order-service';
const logDir = '/var/log/app';
const logFile = path.join(logDir, 'app.log');

if (!fs.existsSync(logDir)){
    fs.mkdirSync(logDir, { recursive: true });
}

let ordersPlaced = 0;

const writeLog = (level, message) => {
    const logEntry = JSON.stringify({
        level,
        message,
        timestamp: new Date().toISOString()
    });
    fs.appendFile(logFile, logEntry + '\n', (err) => {
        if (err) console.error('Failed to write to log file:', err);
    });
    console.log(logEntry);
};

app.use((req, res, next) => {
    writeLog('info', `Received ${req.method} request for ${req.url}`);
    next();
});

app.post('/orders', (req, res) => {
    ordersPlaced++;
    writeLog('info', 'Order created successfully');
    res.json({ status: 'created', orderId: 123 });
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy' });
});

app.get('/metrics', (req, res) => {
    let prometheusMetrics = '';
    prometheusMetrics += '# HELP orders_total The total number of orders placed.\n';
    prometheusMetrics += '# TYPE orders_total counter\n';
    prometheusMetrics += `orders_total ${ordersPlaced}\n`;
    
    res.set('Content-Type', 'text/plain');
    res.send(prometheusMetrics);
});

app.listen(port, () => {
    console.log(`${serviceName} listening on port ${port}`);
    writeLog('info', `${serviceName} started`);
});
