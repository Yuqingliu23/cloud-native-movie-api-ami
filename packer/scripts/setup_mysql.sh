#!/bin/bash
set -ex

echo "================================"
PRIVATE_IP=${PRIVATE_IP:-"localhost"}
DATABASE_USER_NAME=${DATABASE_USER_NAME:-"default_user"}
DATABASE_PASSWORD=${DB_PASSWORD:-"default_password"}

# Install MariaDB
sudo apt-get update
sudo apt-get install -y mariadb-server

# Stop MySQL before configuration
sudo systemctl stop mariadb || true

while [ ! -e /dev/xvdf ] && [ ! -e /dev/sdf ]; do
  echo "Waiting for EBS volume to be attached..."
  lsblk 
  sleep 5
done

DEVICE_NAME=$([ -e /dev/xvdf ] && echo "/dev/xvdf" || echo "/dev/sdf")

echo "Current block devices:"
lsblk
echo "Current mount points:"
df -h

echo "Formatting EBS volume..."
sudo mkfs.ext4 -F -E lazy_itable_init=0,lazy_journal_init=0 $DEVICE_NAME

sudo mkdir -p /mnt/mysql-data
sudo rm -rf /mnt/mysql-data/*  # Ensure clean state

echo "Mounting EBS volume..."
if ! sudo mount $DEVICE_NAME /mnt/mysql-data; then
  echo "Mount failed. Checking dmesg output..."
  dmesg | tail -n 20
  
  echo "Retrying mount with explicit filesystem type..."
  sudo mount -t ext4 $DEVICE_NAME /mnt/mysql-data || {
    echo "Mount still failed. Emergency reformat..."
    sudo mkfs.ext4 -F -E lazy_itable_init=0,lazy_journal_init=0 $DEVICE_NAME
    sudo mount -t ext4 $DEVICE_NAME /mnt/mysql-data
  }
fi

# Add to fstab for persistence
disk_uuid=$(sudo blkid "$DEVICE_NAME" | awk '{print $2}')
if ! grep -qs "${disk_uuid} /mnt/mysql-data" /etc/fstab; then
  echo "${disk_uuid} /mnt/mysql-data ext4 defaults 0 0" | sudo tee -a /etc/fstab
fi

# Set correct permissions
sudo chown -R mysql:mysql /mnt/mysql-data
sudo chmod -R 755 /mnt/mysql-data

# Configure MySQL
sudo tee /etc/mysql/mariadb.conf.d/99-custom.cnf << EOF
[mysqld]
datadir=/mnt/mysql-data
bind-address=0.0.0.0
innodb_flush_method=O_DIRECT
innodb_buffer_pool_size=128M
max_connections=100
skip-external-locking
skip-name-resolve
EOF

# Configure AppArmor
sudo tee /etc/apparmor.d/tunables/alias << EOF
alias /var/lib/mysql/ -> /mnt/mysql-data/,
EOF

sudo tee /etc/apparmor.d/usr.sbin.mysqld << EOF
#include <tunables/global>

/usr/sbin/mysqld {
  #include <abstractions/base>
  #include <abstractions/nameservice>
  #include <abstractions/user-tmp>
  #include <abstractions/mysql>
  #include <abstractions/winbind>

  capability dac_override,
  capability sys_resource,
  capability setgid,
  capability setuid,

  /etc/mysql/** r,
  /var/log/mysql/ r,
  /var/log/mysql/* rw,
  /var/run/mysqld/mysqld.pid rw,
  /var/run/mysqld/mysqld.sock w,
  /run/mysqld/mysqld.pid rw,
  /run/mysqld/mysqld.sock w,

  /sys/devices/system/cpu/ r,
  /sys/devices/system/node/ r,
  /sys/devices/system/node/** r,

  /usr/sbin/mysqld mr,
  /usr/share/mysql/** r,

  /mnt/mysql-data/ r,
  /mnt/mysql-data/** rwk,
}
EOF

# Reload AppArmor
sudo systemctl restart apparmor

# Initialize MySQL data directory if needed
if [ ! -f "/mnt/mysql-data/mysql/user.MYD" ]; then
  echo "Initializing MySQL data directory..."
  sudo mysql_install_db --user=mysql --datadir=/mnt/mysql-data
fi

# Start MariaDB
sudo systemctl enable mariadb
sudo systemctl start mariadb

# Wait for MySQL to start
echo "Waiting for MySQL to start..."
for i in {1..30}; do
  if sudo systemctl is-active mariadb >/dev/null; then
    echo "MySQL is running"
    break
  fi
  echo "Waiting... ($i/30)"
  sleep 2
done

# Verify datadir
echo "Verifying MySQL data directory..."
sudo mysql -e "SELECT @@datadir;"

# Create database and user
 sudo mysql -e "CREATE DATABASE IF NOT EXISTS recommend1;"
  sudo mysql -e "CREATE USER IF NOT EXISTS '$DATABASE_USER_NAME'@'%' IDENTIFIED BY '$DATABASE_PASSWORD';"
  sudo mysql -e "ALTER USER '$DATABASE_USER_NAME'@'%' IDENTIFIED BY '$DATABASE_PASSWORD';"
  sudo mysql -e "GRANT ALL PRIVILEGES ON recommend1.* TO '$DATABASE_USER_NAME'@'%';"
  echo "Database 'recommend' and user $DATABASE_USER_NAME configured!"
  
# Test connection
echo "Testing database connection..."
mysql -u"${DATABASE_USER_NAME}" -p"${DB_PASSWORD}" -h 127.0.0.1 --protocol=tcp -e "SELECT VERSION();" recommend1

# Show final status
echo "MySQL status:"
sudo systemctl status mariadb --no-pager
echo "MySQL process:"
ps aux | grep mysql
echo "MySQL ports:"
echo "Data directory permissions:"
ls -la /mnt/mysql-data
