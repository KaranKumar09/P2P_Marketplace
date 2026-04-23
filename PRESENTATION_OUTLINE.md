# BuyAndSell Presentation Outline (10 Slides)

## Slide 1 - Title
- Enterprise Application Automation
- Project: BuyAndSell DevOps Deployment
- Name, Roll Number, Department

## Slide 2 - Problem
- Manual deployment is slow and error-prone
- Difficult to scale and monitor

## Slide 3 - Objective
- Containerize existing p2p marketplace app
- Deploy on Kubernetes cluster (AWS EC2)
- Add scaling and monitoring

## Slide 4 - Architecture
- Local VS Code -> Docker -> Docker Hub -> AWS EC2 -> Kubernetes -> Monitoring

## Slide 5 - Docker
- Dockerfile created for existing app
- docker-compose for local test
- Image pushed to Docker Hub: buyandsell

## Slide 6 - AWS + Kubernetes Setup
- 3 EC2 instances: 1 master, 2 workers
- kubeadm used for fast cluster setup

## Slide 7 - Kubernetes Deployment
- Deployment.yaml for pods
- Service.yaml (NodePort) for external access

## Slide 8 - Helm + HPA
- Helm chart for reusable deployment
- HPA for CPU-based auto scaling

## Slide 9 - Monitoring
- Prometheus for metrics collection
- Grafana for dashboards and visualization

## Slide 10 - Demo + Conclusion
- Live app access
- Show pods, HPA, Grafana
- Key learning and future improvements
