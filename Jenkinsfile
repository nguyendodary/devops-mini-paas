// ─── Jenkinsfile ──────────────────────────────────────────────
// DevOps Mini PaaS - Jenkins CI/CD Pipeline
//
// Pipeline stages:
//   1. Install   - Install dependencies
//   2. Build     - Build frontend & backend
//   3. Test      - Run tests
//   4. Docker    - Build & push Docker images
//   5. Deploy    - Deploy to target environment
//

pipeline {
    agent any

    environment {
        DOCKER_REGISTRY = credentials('docker-registry-url')
        BACKEND_IMAGE   = "${DOCKER_REGISTRY}/devops-paas-backend"
        FRONTEND_IMAGE  = "${DOCKER_REGISTRY}/devops-paas-frontend"
        IMAGE_TAG       = "${env.BUILD_NUMBER}"
    }

    tools {
        nodejs 'NodeJS-18'
    }

    stages {

        // ─── Install Stage ────────────────────────────────────
        stage('Install') {
            steps {
                sh '''
                    echo "Installing backend dependencies..."
                    cd backend && npm ci

                    echo "Installing frontend dependencies..."
                    cd ../frontend && npm ci --legacy-peer-deps
                '''
            }
        }

        // ─── Build Stage ──────────────────────────────────────
        stage('Build') {
            steps {
                sh '''
                    echo "Building frontend..."
                    cd frontend && npm run build
                '''
            }
        }

        // ─── Test Stage ───────────────────────────────────────
        stage('Test') {
            parallel {
                stage('Test Backend') {
                    steps {
                        sh 'cd backend && npm test'
                    }
                }
                stage('Test Frontend') {
                    steps {
                        sh 'cd frontend && npm test -- --coverage --watchAll=false'
                    }
                }
            }
        }

        // ─── Docker Build & Push ──────────────────────────────
        stage('Docker Build & Push') {
            steps {
                withDockerRegistry([credentialsId: 'docker-registry-creds', url: "https://${DOCKER_REGISTRY}"]) {
                    sh """
                        // Build and push backend image
                        docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} -t ${BACKEND_IMAGE}:latest ./backend
                        docker push ${BACKEND_IMAGE}:${IMAGE_TAG}
                        docker push ${BACKEND_IMAGE}:latest

                        // Build and push frontend image
                        docker build --build-arg REACT_APP_API_URL=http://localhost/api \
                            -t ${FRONTEND_IMAGE}:${IMAGE_TAG} \
                            -t ${FRONTEND_IMAGE}:latest ./frontend
                        docker push ${FRONTEND_IMAGE}:${IMAGE_TAG}
                        docker push ${FRONTEND_IMAGE}:latest
                    """
                }
            }
        }

        // ─── Deploy Stage ─────────────────────────────────────
        stage('Deploy') {
            when {
                branch 'main'  // Only deploy from main branch
            }
            steps {
                sh '''
                    // Pull latest images and restart services
                    docker-compose pull
                    docker-compose up -d --remove-orphans
                    docker image prune -f
                '''
            }
        }
    }

    // ─── Post Actions ─────────────────────────────────────────
    post {
        always {
            // Clean up workspace
            cleanWs()
        }
        success {
            echo 'Pipeline completed successfully!'
        }
        failure {
            echo 'Pipeline failed! Check the logs above for details.'
        }
    }
}
