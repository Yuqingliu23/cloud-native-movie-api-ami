# Cloud-Native Movie API with AMI Build

## Overview

This project is a cloud-native web application built with Node.js, Express.js, and MySQL. It provides a RESTful API for movie-related data, including movie details, ratings, links, user authentication, and health checks.

In addition to backend development, the project demonstrates cloud engineering practices through AWS deployment, AMI creation with Packer, automated workflows with GitHub Actions, and monitoring integration with Amazon CloudWatch.

## Tech Stack

- Backend: Node.js, Express.js
- Database: MySQL
- Authentication: JWT
- Testing: Jest, Supertest
- Cloud Platform: AWS
- Image Build: Packer
- CI/CD: GitHub Actions
- Monitoring: Amazon CloudWatch

## Key Features

- RESTful API for movie data access
- User registration and login with JWT authentication
- Health check endpoint for service monitoring
- MySQL-based persistent storage
- Automated AMI build process with Packer
- Deployment workflow integrated with GitHub Actions
- CloudWatch configuration for logging and monitoring

## Project Structure

```text
web-app/        Application source code
packer/         Packer templates and provisioning scripts
.github/        GitHub Actions workflows
cws/            CloudWatch configuration files
grader/         Grading and validation scripts
assignment12/   Additional cloud/API gateway related files
```

## Local Setup

## Prerequisites

- Node.js
- MySQL
- npm

## Installation

```bash
cd web-app
npm install
```

## Environment Configuration

Create a `.env` file and configure the required database and application settings.

## Run the Application

```bash
npm run dev
```

The application will start on port `8080` by default.

## API Overview

Main endpoints include:

```text
POST /v1/register       Register a new user
POST /v1/login          User login
GET  /v1/healthcheck    Check service and database health
GET  /v1/movie/...      Retrieve movie-related information
GET  /v1/rating/...     Retrieve movie ratings
GET  /v1/link/...       Retrieve external movie links
GET  /v2/metadata       Retrieve API metadata
```

## Cloud Deployment and Automation

This project is designed for cloud-native deployment on AWS. It includes:

- Packer templates for building an Amazon Machine Image
- GitHub Actions workflows for automated build and deployment
- CloudWatch agent configuration for monitoring and logging

These components help automate infrastructure preparation, application deployment, and operational visibility in the cloud environment.

## Testing

Run the test suite with:

```bash
npm test
```

The project uses Jest and Supertest for integration and API validation.