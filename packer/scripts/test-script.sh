#!/bin/bash
set -e

echo "Starting system tests..."

# Test system packages
echo "Testing required packages..."
command -v nginx >/dev/null 2>&1 || { echo "nginx not installed"; exit 1; }
command -v node >/dev/null 2>&1 || { echo "nodejs not installed"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm not installed"; exit 1; }
command -v mysql >/dev/null 2>&1 || { echo "mysql-client not installed"; exit 1; }

# Test nginx
echo "Testing nginx configuration..."
sudo nginx -t || { echo "nginx configuration test failed"; exit 1; }
sudo systemctl is-active --quiet nginx || { echo "nginx is not running"; exit 1; }

# Test web application files
echo "Testing web application setup..."
if [ ! -d "/opt/webapp" ]; then
    echo "Web application directory not found"
    exit 1
fi

# Test node_modules
if [ ! -d "/opt/webapp/node_modules" ]; then
    echo "node_modules not found in web application directory"
    exit 1
fi

# Test web application health
echo "Testing web application health..."
if nc -zv -w 2 127.0.0.1 8080 &>/dev/null; then
    echo "Web application is running"
else
    echo "Web application is not running"
    exit 1
fi

# Test nginx port
if nc -zv -w 2 127.0.0.1 80 &>/dev/null; then
    echo "nginx is running"
else
    echo "nginx is not running"
    exit 1
fi

# Show service status
echo "Service status:"
sudo systemctl status app.service || true
sudo systemctl status nginx || true

echo "Port status:"
sudo netstat -tulpn || true

echo "All tests passed successfully!"