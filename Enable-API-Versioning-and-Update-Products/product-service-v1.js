const http = require('http');
const url = require('url');

const products = [
    { id: 1, name: "Laptop", price: 999.99, category: "Electronics" },
    { id: 2, name: "Phone", price: 599.99, category: "Electronics" },
    { id: 3, name: "Book", price: 19.99, category: "Education" }
];

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');

    if (path === '/products' && method === 'GET') {
        // V1 returns simple product structure
        res.writeHead(200);
        res.end(JSON.stringify({
            version: "1.0",
            products: products
        }));
    } else if (path.startsWith('/products/') && method === 'GET') {
        const id = parseInt(path.split('/')[2]);
        const product = products.find(p => p.id === id);
        if (product) {
            res.writeHead(200);
            res.end(JSON.stringify({
                version: "1.0",
                product: product
            }));
        } else {
            res.writeHead(404);
            res.end(JSON.stringify({ error: "Product not found" }));
        }
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: "Endpoint not found" }));
    }
});

server.listen(3001, () => {
    console.log('Product Service v1 running on port 3001');
});
