const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 9000;
const METRICS_URL = process.env.APP_METRICS_URL || 'http://localhost:3000/metrics';
const parsedScrapeInterval = parseInt(process.env.SCRAPE_INTERVAL_MS || '15000', 10);
const SCRAPE_INTERVAL_MS = Number.isFinite(parsedScrapeInterval) && parsedScrapeInterval > 0
    ? parsedScrapeInterval
    : 15000;
const SERVICE_NAME = process.env.SERVICE_NAME || 'unknown-service';
const ENVIRONMENT = process.env.ENVIRONMENT || 'development';

// Function to enrich Prometheus metrics with additional labels
function enrichPrometheusMetrics(metricsText) {
    const lines = metricsText.split('\n');
    const enrichedLines = [];
    
    for (let line of lines) {
        // Skip empty lines
        if (!line.trim()) {
            continue;
        }
        
        // Pass through comment lines (HELP and TYPE)
        if (line.startsWith('#')) {
            enrichedLines.push(line);
            continue;
        }
        
        // Parse and enrich metric lines
        // Format: metric_name{label1="value1"} value
        // or: metric_name value
        const match = line.match(/^([a-zA-Z_:][a-zA-Z0-9_:]*)({[^}]*})?\s+(.+)$/);
        
        if (match) {
            const metricName = match[1];
            const existingLabels = match[2] || '';
            const value = match[3];
            
            // Add new labels
            let newLabels;
            if (existingLabels) {
                // Existing labels present, add new ones
                const labelsContent = existingLabels.slice(1, -1); // Remove { }
                newLabels = `{${labelsContent},service_name="${SERVICE_NAME}",environment="${ENVIRONMENT}"}`;
            } else {
                // No existing labels
                newLabels = `{service_name="${SERVICE_NAME}",environment="${ENVIRONMENT}"}`;
            }
            
            enrichedLines.push(`${metricName}${newLabels} ${value}`);
        } else {
            // Couldn't parse, pass through as-is
            enrichedLines.push(line);
        }
    }
    
    return enrichedLines.join('\n') + '\n';
}

let lastMetrics = '# Metrics not scraped yet\n';
let lastScrapeOk = false;

async function scrapeMetrics() {
    try {
        const response = await axios.get(METRICS_URL);
        const metricsText = response.data;
        const enrichedMetrics = enrichPrometheusMetrics(metricsText);
        lastMetrics = enrichedMetrics;
        lastScrapeOk = true;
    } catch (err) {
        console.error(`Error scraping metrics from ${METRICS_URL}:`, err.message);
        lastScrapeOk = false;
    }
}

setInterval(scrapeMetrics, SCRAPE_INTERVAL_MS);
scrapeMetrics();

app.get('/metrics', async (req, res) => {
    res.set('Content-Type', 'text/plain');
    if (!lastScrapeOk) {
        res.set('X-Metrics-Status', 'stale');
    }
    res.send(lastMetrics);
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy' });
});

app.listen(PORT, () => {
    console.log(`Metrics sidecar listening on port ${PORT}`);
    console.log(`Scraping from ${METRICS_URL}`);
});
