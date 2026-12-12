
pipeline {
    agent any

    tools {
        jdk 'JDK21'
        maven 'Maven3'
    }

    options {
        skipDefaultCheckout(true)
    }

    environment {
        IMAGE_TAG = "${BUILD_NUMBER}"
        DOCKER_NETWORK = "safetrail-net"
    }

    stages {

        stage('1. GitHub Checkout') {
            steps {
                checkout scm
                sh 'echo "GitHub checkout successful"'
            }
        }

        stage('2. Maven Build') {
            steps {
                sh '''
                    java -version
                    mvn -version

                    mvn -B -f backend/pom.xml clean package -DskipTests
                '''
            }
        }

        stage('3. Docker Build') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-credentials',
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    )
                ]) {
                    sh '''
                        set -eu

                        docker build \
                          -t "$DOCKERHUB_USER/safetrail-backend:$IMAGE_TAG" \
                          -t "$DOCKERHUB_USER/safetrail-backend:latest" \
                          ./backend

                        docker build \
                          -t "$DOCKERHUB_USER/safetrail-frontend:$IMAGE_TAG" \
                          -t "$DOCKERHUB_USER/safetrail-frontend:latest" \
                          ./frontend

                        docker build \
                          -t "$DOCKERHUB_USER/safetrail-ai:$IMAGE_TAG" \
                          -t "$DOCKERHUB_USER/safetrail-ai:latest" \
                          ./ai-service
                    '''
                }
            }
        }

        stage('4. Docker Hub Push') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-credentials',
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    )
                ]) {
                    sh '''
                        set -eu

                        echo "$DOCKERHUB_TOKEN" | docker login \
                          -u "$DOCKERHUB_USER" --password-stdin

                        docker push "$DOCKERHUB_USER/safetrail-backend:$IMAGE_TAG"
                        docker push "$DOCKERHUB_USER/safetrail-backend:latest"

                        docker push "$DOCKERHUB_USER/safetrail-frontend:$IMAGE_TAG"
                        docker push "$DOCKERHUB_USER/safetrail-frontend:latest"

                        docker push "$DOCKERHUB_USER/safetrail-ai:$IMAGE_TAG"
                        docker push "$DOCKERHUB_USER/safetrail-ai:latest"

                        docker logout
                    '''
                }
            }
        }

        stage('5. Docker Run - Deploy on EC2') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-credentials',
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_TOKEN'
                    ),
                    string(credentialsId: 'safetrail-db-url',
                           variable: 'DB_URL'),
                    string(credentialsId: 'safetrail-db-username',
                           variable: 'DB_USERNAME'),
                    string(credentialsId: 'safetrail-db-password',
                           variable: 'DB_PASSWORD'),
                    string(credentialsId: 'safetrail-jwt-secret',
                           variable: 'JWT_SECRET')
                ]) {
                    sh '''
                        set -eu

                        echo "$DOCKERHUB_TOKEN" | docker login \
                          -u "$DOCKERHUB_USER" --password-stdin

                        docker pull "$DOCKERHUB_USER/safetrail-ai:$IMAGE_TAG"
                        docker pull "$DOCKERHUB_USER/safetrail-backend:$IMAGE_TAG"
                        docker pull "$DOCKERHUB_USER/safetrail-frontend:$IMAGE_TAG"

                        docker network create "$DOCKER_NETWORK" 2>/dev/null || true

                        docker rm -f safetrail-frontend safetrail-backend safetrail-ai || true

                        docker run -d \
                          --name safetrail-ai \
                          --network "$DOCKER_NETWORK" \
                          --network-alias ai-service \
                          --restart unless-stopped \
                          "$DOCKERHUB_USER/safetrail-ai:$IMAGE_TAG"

                        docker run -d \
                          --name safetrail-backend \
                          --network "$DOCKER_NETWORK" \
                          --network-alias backend \
                          --restart unless-stopped \
                          -e PORT=8081 \
                          -e SPRING_DATASOURCE_URL="$DB_URL" \
                          -e SPRING_DATASOURCE_USERNAME="$DB_USERNAME" \
                          -e SPRING_DATASOURCE_PASSWORD="$DB_PASSWORD" \
                          -e JWT_SECRET="$JWT_SECRET" \
                          -e JWT_EXPIRATION=86400000 \
                          -e AI_SERVICE_URL=http://ai-service:5000/analyze \
                          "$DOCKERHUB_USER/safetrail-backend:$IMAGE_TAG"

                        docker run -d \
                          --name safetrail-frontend \
                          --network "$DOCKER_NETWORK" \
                          -p 80:80 \
                          --restart unless-stopped \
                          "$DOCKERHUB_USER/safetrail-frontend:$IMAGE_TAG"

                        docker logout

                        docker ps
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'SafeTrail CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'SafeTrail pipeline failed. Check Console Output.'
        }
    }
}
