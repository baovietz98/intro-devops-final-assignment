pipeline {
  agent any

  environment {
    IMAGE_NAME = 'intro-devops-api'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Lint') {
      steps {
        sh 'npm run lint'
      }
    }

    stage('Unit Test') {
      steps {
        sh 'npm test'
      }
    }

    stage('Docker Build') {
      steps {
        sh 'docker build -t ${IMAGE_NAME}:${BUILD_NUMBER} .'
      }
    }
  }

  post {
    success {
      echo 'Pipeline succeeded. Configure email, Slack, or Telegram notification here.'
    }
    failure {
      echo 'Pipeline failed. Configure email, Slack, or Telegram notification here.'
    }
  }
}
