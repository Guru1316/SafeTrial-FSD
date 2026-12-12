pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
    }

    stages {
        stage('GitHub Checkout') {
            steps {
                checkout scm
                sh 'echo "Code fetched from GitHub successfully"'
                sh 'ls -la'
            }
        }

        stage('Maven Build') {
            steps {
                sh 'mvn -B -f backend/pom.xml clean package -DskipTests'
            }
        }
    }
}
