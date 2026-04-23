# buyandsell - Simple DevOps Deployment Project

This is your existing **p2p marketplace** project prepared with a simple DevOps flow for college presentation.

## 1) What Was Added

- Docker setup for your existing app
- Kubernetes YAML files
- Basic Helm chart
- HPA for auto scaling
- Prometheus + Grafana installation script
- Simple EC2 + kubeadm setup scripts

## 2) Project Structure

```text
p2p-marketplace/
├── Dockerfile
├── docker-compose.yml
├── k8s/
│   ├── deployment.yaml
│   ├── service.yaml
│   └── hpa.yaml
├── helm/
│   └── buyandsell/
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
│           ├── _helpers.tpl
│           ├── deployment.yaml
│           ├── service.yaml
│           └── hpa.yaml
├── scripts/
│   └── devops/
│       ├── 01-ec2-common-setup.sh
│       ├── 02-master-init.sh
│       ├── 03-worker-join.sh
│       └── 04-monitoring.sh
└── README.md
```

## 3) Architecture (Easy Explanation)

- You build Docker image in local VS Code.
- You push image to Docker Hub (`buyandsell`).
- 3 EC2 instances make a Kubernetes cluster (1 master, 2 workers).
- Kubernetes pulls your Docker image and runs app pods.
- NodePort exposes app to browser.
- HPA automatically increases/decreases pods using CPU.
- Prometheus collects metrics and Grafana shows dashboards.

## 4) LOCAL Commands (VS Code)

### 4.1 Run locally with Docker Compose (development mode)

```bash
docker compose up --build
```

Open: `http://localhost:3000`

Stop:

```bash
docker compose down
```

If the app opens but you see auth warnings in the logs, use the troubleshooting notes below.

### 4.2 Build production image and push to Docker Hub

Replace `YOUR_DOCKERHUB_USERNAME` with your username.

```bash
docker build -t buyandsell:latest .
docker tag buyandsell:latest sunilkumarmehta2002/buyandsell:latest
docker login
docker push sunilkumarmehta2002/buyandsell:latest
```

## 5) AWS EC2 Setup (3 Instances)

Create 3 Ubuntu instances:
- `master`
- `worker1`
- `worker2`

Use same VPC/subnet/security-group for simplicity.

### 5.1 Security Group Rules (Simple)

| Type | Port | Source | Why |
|---|---:|---|---|
| SSH | 22 | Your IP | connect to EC2 |
| Kubernetes API | 6443 | SG itself | master API |
| etcd | 2379-2380 | SG itself | cluster internal |
| kubelet API | 10250 | SG itself | node communication |
| scheduler | 10259 | SG itself | control plane |
| controller-manager | 10257 | SG itself | control plane |
| NodePort Range | 30000-32767 | 0.0.0.0/0 (or your IP) | access app |
| Calico BGP (optional) | 179 | SG itself | CNI networking |

### 5.2 Common setup on all 3 nodes

Copy and run script contents from `scripts/devops/01-ec2-common-setup.sh`.

Or run directly (after copying project files):

```bash
chmod +x scripts/devops/*.sh
./scripts/devops/01-ec2-common-setup.sh
```

### 5.3 Initialize master

On master:

```bash
./scripts/devops/02-master-init.sh
kubectl get nodes
```

Save the `kubeadm join ...` command shown in output.

### 5.4 Join workers

On each worker, run the same common setup first, then run join command from master.

Example:

```bash
sudo kubeadm join <MASTER_PRIVATE_IP>:6443 --token <TOKEN> --discovery-token-ca-cert-hash sha256:<HASH>
```

Back on master:

```bash
kubectl get nodes
```

## 6) Kubernetes Deployment (Simple YAML)

Before deploy, edit image in `k8s/deployment.yaml`:
- `YOUR_DOCKERHUB_USERNAME/buyandsell:latest`

### 6.1 Deploy app

```bash
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl get pods
kubectl get svc
```

Open app in browser:

```text
http://<ANY_NODE_PUBLIC_IP>:30080
```

## 7) Helm (Basic Only)

Helm is a package manager for Kubernetes.
In this project, Helm wraps your Deployment + Service + HPA into reusable templates.
You only change values in `values.yaml` and deploy quickly.

### 7.1 Deploy with Helm

Edit image repository in `helm/buyandsell/values.yaml` first.

```bash
helm install buyandsell-release ./helm/buyandsell
kubectl get all
```

Upgrade later:

```bash
helm upgrade buyandsell-release ./helm/buyandsell
```

## 8) Horizontal Pod Autoscaler (HPA)

### 8.1 Apply HPA (YAML way)

```bash
kubectl apply -f k8s/hpa.yaml
kubectl get hpa
```

### 8.2 Install Metrics Server (needed for CPU scaling)

```bash
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl get deployment metrics-server -n kube-system
```

### 8.3 Test scaling

```bash
kubectl run -i --tty load-generator --rm --image=busybox -- /bin/sh
```

Inside container run:

```bash
while true; do wget -q -O- http://buyandsell-service.default.svc.cluster.local; done
```

In another terminal:

```bash
kubectl get hpa -w
```

## 9) Monitoring (Prometheus + Grafana)

### 9.1 Install Helm (if not installed)

```bash
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

### 9.2 Install monitoring stack

```bash
./scripts/devops/04-monitoring.sh
```

### 9.3 Port-forward access

Prometheus:

```bash
kubectl port-forward -n monitoring svc/monitoring-kube-prometheus-prometheus 9090:9090
```

Grafana:

```bash
kubectl port-forward -n monitoring svc/monitoring-grafana 3000:80
```

Open:
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3000`

Get Grafana admin password:

```bash
kubectl get secret -n monitoring monitoring-grafana -o jsonpath='{.data.admin-password}' | base64 -d; echo
```

Default Grafana username: `admin`

### 9.4 Dashboard setup (simple)

- Login to Grafana
- Go to Dashboards → Import
- Use ID `315` (Kubernetes cluster monitoring) or search from Grafana dashboard catalog
- Select Prometheus data source and import

## 10) Troubleshooting

### 10.1 `JWEDecryptionFailed` or `JWT_SESSION_ERROR`

- This usually means the browser has an old session cookie from a previous secret.
- Clear browser cookies for `localhost` or use an incognito window.
- Keep `NEXTAUTH_SECRET` unchanged in `docker-compose.yml` while testing.

### 10.2 `No user found with this email`

- This is from the app login flow, not Docker.
- First create an account using the signup page, or use Google login if enabled.

### 10.3 `Connection not authenticating` in MongoDB logs

- This is normal for the local MongoDB container when authentication is not enabled.
- It does not stop the app unless the database URL is wrong.

## 11) End-to-End Workflow (Presentation Flow)

```text
Local VS Code
-> Docker Build
-> Push to Docker Hub (buyandsell)
-> AWS EC2 (3 instances)
-> Kubernetes cluster (kubeadm)
-> Deploy app (YAML / Helm)
-> HPA scaling
-> Prometheus + Grafana monitoring
```

## 12) Screenshot Placeholders

Add screenshots here before final submission:
- `screenshots/01-docker-local.png`
- `screenshots/02-dockerhub-image.png`
- `screenshots/03-k8s-nodes.png`
- `screenshots/04-k8s-pods-service.png`
- `screenshots/05-hpa.png`
- `screenshots/06-grafana-dashboard.png`

## 13) 10-Slide PPT Outline

1. Problem Statement (manual deployment is hard)
2. Project Goal (simple automated deployment for Buy & Sell app)
3. Existing Application Overview (p2p marketplace)
4. Solution Architecture (Local -> Docker -> AWS -> K8s -> Monitoring)
5. Dockerization (Dockerfile + docker-compose)
6. AWS EC2 Cluster Setup (1 master, 2 workers)
7. Kubernetes Deployment (Deployment + NodePort Service)
8. Helm + HPA (packaging + scaling)
9. Monitoring with Prometheus and Grafana
10. Demo + Results + Future improvements

## 14) Viva Questions with Simple Answers

1. Why use Docker?
- Docker makes app run the same on all machines.

2. Why use Kubernetes?
- Kubernetes manages containers, scaling, and self-healing.

3. What is kubeadm?
- kubeadm is a tool to quickly set up Kubernetes clusters.

4. Why 1 master and 2 workers?
- It is a simple multi-node setup for learning scheduling and scaling.

5. What is NodePort?
- NodePort exposes app using `<NodeIP>:<Port>`.

6. What is Helm?
- Helm is Kubernetes package manager using templates.

7. What does HPA do?
- HPA increases/decreases pod count based on CPU usage.

8. Why metrics-server?
- HPA needs CPU metrics, and metrics-server provides them.

9. Why Prometheus?
- Prometheus collects Kubernetes and app metrics.

10. Why Grafana?
- Grafana visualizes metrics in dashboards.

## 15) Final Notes

- Keep all versions and commands as shown.
- Replace placeholder values before demo.
- For college project, this setup is complete, simple, and presentation-ready.
