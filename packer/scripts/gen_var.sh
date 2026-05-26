#!/bin/bash

echo "Initializing environment file..."

sudo mkdir -p /opt/webapp
sudo chown -R ubuntu:ubuntu /opt/webapp
sudo chmod -R 755 /opt/webapp
touch /opt/webapp/.env
echo "DB_HOST=$PRIVATE_IP" >> /opt/webapp/.env
echo "DB_PORT=3306" >> /opt/webapp/.env
echo "DB_USER=$DATABASE_USER_NAME" >> /opt/webapp/.env
echo "DB_PASSWORD=$DB_PASSWORD" >> /opt/webapp/.env
echo "DB_NAME=recommend1" >> /opt/webapp/.env
echo "WEBAPP_SECRET_KEY=$WEBAPP_SECRET_KEY" >> /opt/webapp/.env

echo "==============Environment variables"=============="
cat  /opt/webapp/.env
echo "==============Environment file contents"=============="

sudo echo "Environment file generated!"
