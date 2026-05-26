packer {
  required_plugins {
    amazon = {
      source  = "github.com/hashicorp/amazon"
      version = "~> 1.2.6"
    }
  }
}

variable "aws_region" {
  type    = string
  default = "us-east-2"
}

variable "source_ami" {
  type    = string
  default = "ami-0cb91c7de36eed2cb" 
}

variable "database_user" {
  type    = string
  default = ""
}

variable "database_password" {
  type    = string
  default = ""
  sensitive = true
}

source "amazon-ebs" "mysql" {
  ami_name      = "mysql-server-production"  
  instance_type = "t2.micro"
  region        = var.aws_region
  source_ami    = var.source_ami
  ssh_username  = "ubuntu"

 
  launch_block_device_mappings {
    device_name = "/dev/sda1"
    volume_size = 8
    volume_type = "gp3"
    delete_on_termination = true
  }


  launch_block_device_mappings {
    device_name = "/dev/sdf"  
    volume_size = 20
    volume_type = "gp3"
    delete_on_termination = false
    encrypted = true
  }
  
  ami_description = "MySQL server AMI with data volume"
  snapshot_tags = {
    Name = "mysql-snapshot-production"
  }
  ami_users = []  
  force_deregister = false  
  force_delete_snapshot = false 
  
  tags = {
    Name        = "MOVIE MySQL Production AMI"
    Environment = "production"
    BuildDate   = formatdate("YYYY-MM-DD", timestamp())
  }
}

build {
  name = "mysql"
  sources = ["source.amazon-ebs.mysql"]

 provisioner "file" {
    source      = "${path.root}/../web-app"
    destination = "/tmp"
  }

  provisioner "shell" {
    scripts = [
      "./scripts/setup_mysql.sh"
    ]
    environment_vars = [
      "PRIVATE_IP=localhost",
      "DATABASE_USER_NAME=${var.database_user}",
      "DB_PASSWORD=${var.database_password}"
    ]
    
  }

  provisioner "shell" {
    inline = [
      "echo '=== variable valited ==='",
      "echo 'PRIVATE_IP: $PRIVATE_IP'",
      "echo 'DATABASE_USER_NAME: $DATABASE_USER_NAME'",
      "echo 'DB_PASSWORD: $DB_PASSWORD'"
    ]
  }

  provisioner "shell" {
    scripts = [
      "./scripts/gen_var.sh"
    ]
    environment_vars = [
      "PRIVATE_IP=localhost",
      "DATABASE_USER_NAME=${var.database_user}",
      "DB_PASSWORD=${var.database_password}"
    ]
  }

 provisioner "shell" {
    scripts = [
      "./scripts/init_databases.sh"
    ]
    environment_vars = [
      "PRIVATE_IP=localhost",
      "DATABASE_USER_NAME=${var.database_user}",
      "DB_PASSWORD=${var.database_password}"
    ]
  }
  post-processor "manifest" {
    output = "manifest.json"
    strip_path = true
  }
}
