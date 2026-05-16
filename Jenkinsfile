pipeline {
  agent any

  triggers {
    githubPush()
  }

  environment {
    DOCKERHUB_USERNAME = 'chomnan007'
    FRONTEND_IMAGE = "${DOCKERHUB_USERNAME}/fullstack-frontend"
    BACKEND_IMAGE = "${DOCKERHUB_USERNAME}/fullstack-backend"
    DEPLOY_HOST = 'slave01'
    DEPLOY_PATH = '/opt/fullstack-lab'
    SCANNER_HOME = tool 'sonar-scanner'
  }

  tools {
    nodejs 'nodejs'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Frontend Test') {
      steps {
        dir('frontend') {
          sh 'npm ci'
          sh 'CI=true npm test -- --watchAll=false --coverage'
        }
      }
    }

    stage('Backend Validation') {
      steps {
        dir('backend') {
          sh 'npm ci'
          sh 'node --check server.js'
        }
      }
    }

    stage('SonarQube Scan') {
      steps {
        withSonarQubeEnv('sonarqube') {
          sh '''
            ${SCANNER_HOME}/bin/sonar-scanner \
              -Dsonar.projectVersion=${BUILD_NUMBER}
          '''
        }
      }
    }

    stage('Quality Gate') {
      steps {
        timeout(time: 10, unit: 'MINUTES') {
          waitForQualityGate abortPipeline: true
        }
      }
    }

    stage('Build Docker Images') {
      steps {
        sh 'docker build -t ${FRONTEND_IMAGE}:${BUILD_NUMBER} -t ${FRONTEND_IMAGE}:latest ./frontend'
        sh 'docker build -t ${BACKEND_IMAGE}:${BUILD_NUMBER} -t ${BACKEND_IMAGE}:latest ./backend'
      }
    }

    stage('Push to Docker Hub') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials', passwordVariable: 'DOCKERHUB_PASSWORD', usernameVariable: 'DOCKERHUB_USER')]) {
          sh '''
            echo "$DOCKERHUB_PASSWORD" | docker login -u "$DOCKERHUB_USER" --password-stdin
            docker push ${FRONTEND_IMAGE}:${BUILD_NUMBER}
            docker push ${FRONTEND_IMAGE}:latest
            docker push ${BACKEND_IMAGE}:${BUILD_NUMBER}
            docker push ${BACKEND_IMAGE}:latest
          '''
        }
      }
    }

    stage('Deploy to slave01') {
      when {
        branch 'main'
      }
      steps {
        sshagent(credentials: ['slave01-ssh']) {
          sh '''
            ssh -o StrictHostKeyChecking=no ${DEPLOY_HOST} "mkdir -p ${DEPLOY_PATH}"
            scp -o StrictHostKeyChecking=no docker-compose.prod.yml ${DEPLOY_HOST}:${DEPLOY_PATH}/docker-compose.yml
            ssh -o StrictHostKeyChecking=no ${DEPLOY_HOST} "
              export FRONTEND_IMAGE=${FRONTEND_IMAGE}:latest &&
              export BACKEND_IMAGE=${BACKEND_IMAGE}:latest &&
              cd ${DEPLOY_PATH} &&
              docker compose pull &&
              docker compose up -d
            "
          '''
        }
      }
    }
  }

  post {
    success {
      script {
        notifyTelegram("SUCCESS: ${env.JOB_NAME} #${env.BUILD_NUMBER} deployed successfully.")
      }
    }
    failure {
      script {
        notifyTelegram("FAILED: ${env.JOB_NAME} #${env.BUILD_NUMBER}. Please check Jenkins.")
      }
    }
  }
}

def notifyTelegram(String message) {
  withCredentials([
    string(credentialsId: 'telegram-bot-token', variable: 'TELEGRAM_BOT_TOKEN'),
    string(credentialsId: 'telegram-chat-id', variable: 'TELEGRAM_CHAT_ID')
  ]) {
    sh """
      curl -s -X POST https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage \
        -d chat_id=${TELEGRAM_CHAT_ID} \
        --data-urlencode text='${message}'
    """
  }
}
