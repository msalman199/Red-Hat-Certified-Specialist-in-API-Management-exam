const http = require('http');

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.writeHead(200);
    res.end(JSON.stringify({
        message: "API Version Sunset Information",
        deprecated_versions: [
            {
                version: "1.0",
                sunset_date: "2024-12-31T23:59:59Z",
                successor_version: "2.0",
                migration_guide: "/docs/migration-guide"
            }
        ],
        current_versions: [
            {
                version: "2.0",
                status: "current",
                documentation: "/docs/api/v2"
            }
        ]
    }));
});

server.listen(3003, () => {
    console.log('Sunset info service running on port 3003');
});
