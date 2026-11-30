const express = require('express');
const app = express();
const port = 3003;

app.use(express.json());

// Mock GCP Compute Engine endpoint
app.get('/api/v1/compute/instances', (req, res) => {
  res.json({
    provider: 'GCP',
    service: 'Compute Engine',
    instances: [
      { id: 'instance-1', machineType: 'e2-micro', status: 'RUNNING' },
      { id: 'instance-2', machineType: 'e2-small', status: 'TERMINATED' }
    ]
  });
});

// Mock GCP Cloud Storage endpoint
app.get('/api/v1/storage/buckets', (req, res) => {
  res.json({
    provider: 'GCP',
    service: 'Cloud Storage',
    buckets: [
      { name: 'my-gcp-bucket', location: 'us-central1' },
      { name: 'data-bucket', location: 'europe-west1' }
    ]
  });
});

app.listen(port, () => {
  console.log(`GCP Mock API running on port ${port}`);
});
