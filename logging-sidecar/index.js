const fs = require('fs');
const axios = require('axios');
const path = require('path');

const LOG_FILE = process.env.LOG_FILE_PATH || '/var/log/app/app.log';
const AGGREGATOR_URL = process.env.LOG_AGGREGATOR_URL || 'http://log-aggregator:8080/logs';
const SERVICE_NAME = process.env.SERVICE_NAME || 'unknown-service';
const ENVIRONMENT = process.env.ENVIRONMENT || 'development';

console.log(`Starting logging sidecar for ${SERVICE_NAME}`);
console.log(`Tailing ${LOG_FILE}`);
console.log(`Forwarding to ${AGGREGATOR_URL}`);

let fileSize = 0;

// Initial check
if (fs.existsSync(LOG_FILE)) {
    fileSize = fs.statSync(LOG_FILE).size;
}

// Watch for file changes
fs.watchFile(LOG_FILE, { interval: 1000 }, (curr, prev) => {
    if (curr.mtime <= prev.mtime) return;

    if (curr.size < prev.size) {
        // Log rotated
        fileSize = 0;
    }

    const stream = fs.createReadStream(LOG_FILE, {
        start: fileSize,
        end: curr.size
    });

    stream.on('data', (chunk) => {
        const lines = chunk.toString().split('\n');
        lines.forEach(line => {
            if (!line.trim()) return;
            try {
                const logEntry = JSON.parse(line);
                
                // Enrich
                const enrichedLog = {
                    ...logEntry,
                    service_name: SERVICE_NAME,
                    environment: ENVIRONMENT
                };

                // Forward
                axios.post(AGGREGATOR_URL, enrichedLog)
                    .then(() => process.stdout.write('.')) // Activity indicator
                    .catch(err => console.error(`Failed to forward log: ${err.message}`));

            } catch (e) {
                console.error(`Failed to parse log line: ${line}`);
            }
        });
    });

    fileSize = curr.size;
});
