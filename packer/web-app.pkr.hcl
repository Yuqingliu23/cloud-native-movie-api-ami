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
  default = "ami-0cb91c7de36eed2cb"  # Ubuntu 20.04 LTS
}

variable "ami_name" {
  type    = string
  default = "web-server250329"  
}


source "amazon-ebs" "webapp" {
  ami_name      = var.ami_name
  instance_type = "t2.micro"
  region        = var.aws_region
  source_ami    = var.source_ami
  ssh_username  = "ubuntu"
  
 
  ami_description = "Web application AMI"
  snapshot_tags = {
    Name = "webapp-snapshot-production"
  }
  ami_users = []
  force_deregister = false  
  force_delete_snapshot = false 
  
  tags = {
    Name        = "WebApp Production AMI"
    Environment = "production"
    BuildDate   = formatdate("YYYY-MM-DD", timestamp())
  }
}

build {
  name = "web-app"
  sources = ["source.amazon-ebs.webapp"]

  provisioner "file" {
    source      = "${path.root}/../web-app"
    destination = "/tmp"
  }
  
  provisioner "file" {
    source      = "${path.root}/nginx.conf"
    destination = "/tmp/nginx.conf"
  }

  provisioner "file" {
    source      = "${path.root}/app.service"
    destination = "/tmp/app.service"
  }
  
  provisioner "shell" {
    inline = [
      "ls -la /tmp",
      "echo 'Checking copied files...'",
      "pwd"
    ]
  }
  
  provisioner "shell" {
    scripts = [
      "${path.root}/scripts/os_init.sh",
      "${path.root}/scripts/setup_web.sh"
    ]
  }

  post-processor "manifest" {
    output = "manifest.json"
    strip_path = true
  }
}
