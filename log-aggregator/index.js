const express = require('express');
const app = express();
const port = process.env.PORT || 8080;

app.use(express.json());

let logs = [];

// POST /logs - Ingest
app.post('/logs', (req, res) => {
    const logEntry = req.body;
    
    // Validate schema
    if (!logEntry.level || !logEntry.message || !logEntry.timestamp || !logEntry.service_name || !logEntry.environment) {
        return res.status(400).json({ message: 'Invalid log schema' });
    }

    // Store in memory (circular buffer of last 100, requirement says expose last 10)
    logs.push(logEntry);
    if (logs.length > 100) logs.shift();
    
    console.log('Received Log:', JSON.stringify(logEntry));
    
    res.status(202).json({ status: 'accepted' });
});

// GET /logs - Retrieve last 10 received logs
app.get('/logs', (req, res) => {
    const last10 = logs.slice(-10).reverse();
    res.json(last10);
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy' });
});

app.listen(port, () => {
    console.log(`Mock Log Aggregator listening on port ${port}`);
});
