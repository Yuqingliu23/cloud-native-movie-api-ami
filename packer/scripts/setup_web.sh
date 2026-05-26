#!/bin/bash
set -ex

echo "Starting Web AMI setup..."
pwd
ls -la /tmp/

# Create nginx configuration
echo "Setting up nginx..."
sudo rm -f /etc/nginx/sites-enabled/default
sudo mkdir -p /etc/nginx/sites-available
sudo cp /tmp/nginx.conf /etc/nginx/sites-available/webapp.conf
sudo ln -s /etc/nginx/sites-available/webapp.conf /etc/nginx/sites-enabled/

# Set up web application directory
echo "Setting up web application..."
sudo mkdir -p /opt/webapp
sudo cp -r /tmp/web-app/* /opt/webapp/
ls -la /opt/webapp

# Set permissions
sudo chown -R ubuntu:ubuntu /opt/webapp
sudo chmod -R 755 /opt/webapp

# Install dependencies
cd /opt/webapp
echo "Installing npm dependencies..."
sudo -u ubuntu npm install
ls -la

# Set up systemd service
echo "Setting up systemd service..."
sudo cp /tmp/app.service /etc/systemd/system/app.service
sudo systemctl daemon-reload
sudo systemctl enable app.service
sudo systemctl start app.service
sudo systemctl status app.service
journalctl -u app.service 
ps aux | grep node 

# Configure and restart nginx
echo "Configuring nginx..."
sudo sed -i 's/worker_connections 768;/worker_connections 1024;/g' /etc/nginx/nginx.conf
sudo sed -i 's/#\s*multi_accept on;/multi_accept on;/g' /etc/nginx/nginx.conf
sudo systemctl restart nginx

echo "Setup complete!"