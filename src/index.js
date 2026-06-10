'use strict';

const { createServer } = require('./server');

const port = Number(process.env.PORT || 3000);
const server = createServer();

server.listen(port, '0.0.0.0', () => {
  console.log(`Intro DevOps API is running on port ${port}`);
});

process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Server stopped gracefully');
    process.exit(0);
  });
});
