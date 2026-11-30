const http = require('http');
const url = require('url');

const products = [
    { 
        id: 1, 
        name: "Laptop", 
        price: 999.99, 
        category: "Electronics",
        description: "High-performance laptop for professionals",
        inStock: true,
        rating: 4.5,
        reviews: 150
    },
    { 
        id: 2, 
        name: "Phone", 
        price: 599.99, 
        category: "Electronics",
        description: "Latest smartphone with advanced features",
        inStock: true,
        rating: 4.8,
        reviews: 320
    },
    { 
        id: 3, 
        name: "Book", 
        price: 19.99, 
        category: "Education",
        description: "Comprehensive guide to API development",
        inStock: false,
        rating: 4.2,
        reviews: 45
    }
];

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');

    if (path === '/products' && method === 'GET') {
        // V2 returns enhanced product structure with pagination
        const page = parseInt(parsedUrl.query.page) || 1;
        const limit = parseInt(parsedUrl.query.limit) || 10;
        
        res.writeHead(200);
        res.end(JSON.stringify({
            version: "2.0",
            products: products,
            pagination: {
                page: page,
                limit: limit,
                total: products.length
            },
            metadata: {
                timestamp: new Date().toISOString(),
                apiVersion: "2.0"
            }
        }));
    } else if (path.startsWith('/products/') && method === 'GET') {
        const id = parseInt(path.split('/')[2]);
        const product = products.find(p => p.id === id);
        if (product) {
            res.writeHead(200);
            res.end(JSON.stringify({
                version: "2.0",
                product: product,
                metadata: {
                    timestamp: new Date().toISOString(),
                    apiVersion: "2.0"
                }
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

server.listen(3002, () => {
    console.log('Product Service v2 running on port 3002');
});
