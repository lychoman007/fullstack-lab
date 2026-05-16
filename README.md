# Fullstack Lab CI/CD Homework

This project implements the workflow shown in the diagram:

`Users -> GitHub -> Jenkins -> SonarQube -> decision -> Docker build -> Docker Hub push -> deploy on slave01 -> Telegram notification`

## Project Overview

This repository contains:

- `frontend/`: React application served by Nginx
- `backend/`: Express API
- `docker-compose.yml`: local development stack
- `docker-compose.prod.yml`: deployment stack for the Jenkins target server
- `Jenkinsfile`: CI/CD pipeline
- `sonar-project.properties`: SonarQube scan configuration

## CI/CD Flow

1. A user pushes code to GitHub.
2. GitHub webhook triggers Jenkins.
3. Jenkins checks out the repository.
4. Jenkins installs dependencies and runs validation:
   - frontend test
   - backend syntax check
5. Jenkins runs SonarQube analysis.
6. Jenkins waits for the Quality Gate result.
7. If the Quality Gate fails:
   - pipeline stops
   - Jenkins sends a Telegram failure message
8. If the Quality Gate passes:
   - Jenkins builds Docker images
   - Jenkins pushes images to Docker Hub
   - Jenkins connects to `slave01`
   - Jenkins pulls the latest images and starts containers
   - Jenkins sends a Telegram success message

## Required Jenkins Credentials

Create these credentials in Jenkins before running the pipeline:

- `dockerhub-credentials`: Docker Hub username/password
- `sonarqube-token`: SonarQube token if your server requires it
- `telegram-bot-token`: Secret text for Telegram bot token
- `telegram-chat-id`: Secret text for Telegram chat ID
- `slave01-ssh`: SSH private key for the deployment server

## Required Jenkins Tools

Configure these in Jenkins global tools:

- NodeJS
- SonarQube Scanner

Also configure:

- SonarQube server name: `sonarqube`

## GitHub Webhook

In GitHub repository settings, add a webhook:

- Payload URL: `http://<jenkins-server>:8080/github-webhook/`
- Content type: `application/json`

## Docker Hub Repositories

Update the image names in `Jenkinsfile` to your own Docker Hub account:

- `your-dockerhub-username/fullstack-frontend`
- `your-dockerhub-username/fullstack-backend`

## Deployment Target

The deploy stage assumes:

- host name: `slave01`
- Docker and Docker Compose plugin are installed
- application path on server: `/opt/fullstack-lab`

Jenkins copies `docker-compose.prod.yml` to that server and runs:

- `docker compose pull`
- `docker compose up -d`

## Local Run

Run the stack locally with:

```bash
docker compose up --build
```

Frontend:

- `http://localhost:3000`

## Homework Explanation

This homework demonstrates a complete DevOps pipeline:

- CI: GitHub automatically triggers Jenkins on every push
- Code Quality: SonarQube checks source quality before deployment
- CD: passed code is packaged as Docker images and published
- Deployment: latest images are deployed to `slave01`
- Notification: Telegram informs users whether the pipeline failed or succeeded

## Notes

- `frontend/Dockerfile` uses a multi-stage build, so Jenkins does not need a prebuilt React `build/` folder.
- If your instructor wants a different branch, update the `branch` condition in `Jenkinsfile`.
- Replace placeholder values in the pipeline with your actual server names and image names.
