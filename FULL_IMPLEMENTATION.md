# Full AWS Implementation (Run from AWS Instances Only)

No Helm. No Ingress.  
Topology:
- `master`: website/project
- `worker1`: Prometheus
- `worker2`: Grafana
- Access by public IP + NodePort

## 1) On all 3 instances, clone project and run base setup

On `master`, `worker1`, and `worker2`:

```bash
sudo apt update -y
sudo apt install -y git
git clone <YOUR_REPO_URL> p2p-marketplace
cd p2p-marketplace
chmod +x scripts/devops/*.sh
./scripts/devops/01-ec2-common-setup.sh
```

## 2) Initialize Kubernetes on master

On `master`:

```bash
cd ~/p2p-marketplace
./scripts/devops/02-master-init.sh
```

Copy the join command shown in output.

## 3) Join worker nodes to master

On `worker1` and `worker2` (run with join command from master):

```bash
cd ~/p2p-marketplace
./scripts/devops/03-worker-join.sh "kubeadm join <MASTER_PRIVATE_IP>:6443 --token <TOKEN> --discovery-token-ca-cert-hash sha256:<HASH>"
```

## 4) Label nodes for placement

On `master`:

```bash
kubectl get nodes
kubectl label node master workload=app --overwrite
kubectl label node worker1 monitoring=prometheus --overwrite
kubectl label node worker2 monitoring=grafana --overwrite
```

If node names are different, replace `master/worker1/worker2` with actual names from `kubectl get nodes`.

## 5) Create app secret file on master

On `master`:

```bash
cd ~/p2p-marketplace
cp k8s/secret.example.yaml k8s/secret.yaml
vi k8s/secret.yaml
```

Fill real values:
- `NEXTAUTH_SECRET`
- `MONGODB_URL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `IMGBB_API_KEY`

## 6) Deploy everything from master (app + HPA + monitoring)

On `master`:

```bash
cd ~/p2p-marketplace
chmod +x scripts/devops/04-master-deploy-all.sh
./scripts/devops/04-master-deploy-all.sh <MASTER_PUBLIC_IP>
```

This applies:
- app namespace/config/secret/deployment/service
- HPA
- metrics-server
- monitoring namespace
- Prometheus deployment/service
- Grafana deployment/service

## 7) Security group rules (must already be open in AWS)

- Master instance SG: `22`, `6443`, `30080`
- Worker1 SG: `22`, `30090`
- Worker2 SG: `22`, `30300`

If internal cluster communication fails, allow worker/master node-to-node traffic for Kubernetes components in private network.

## 8) Access URLs

- Website: `http://<MASTER_PUBLIC_IP>:30080`
- Prometheus: `http://<WORKER1_PUBLIC_IP>:30090`
- Grafana: `http://<WORKER2_PUBLIC_IP>:30300`

Grafana login:
- Username: `admin`
- Password: `admin123`

## 9) Verify resources

On `master`:

```bash
kubectl get nodes -o wide
kubectl -n buyandsell get deploy,po,svc,hpa
kubectl -n monitoring get deploy,po,svc -o wide
kubectl top nodes
kubectl top pods -n buyandsell
```

## 10) HPA load test

On `master`:

```bash
kubectl run load-generator --rm -i --tty --image=busybox -- /bin/sh
```

Inside container:

```bash
while true; do wget -q -O- http://buyandsell-service.buyandsell.svc.cluster.local; done
```

In another master terminal:

```bash
kubectl -n buyandsell get hpa -w
kubectl -n buyandsell get pods -w
```

## 11) Files used in this flow

- `scripts/devops/01-ec2-common-setup.sh`
- `scripts/devops/02-master-init.sh`
- `scripts/devops/03-worker-join.sh`
- `scripts/devops/04-master-deploy-all.sh`
- `k8s/deployment.yaml`
- `k8s/service.yaml`
- `k8s/hpa.yaml`
- `k8s/prometheus-deployment.yaml`
- `k8s/prometheus-service.yaml`
- `k8s/grafana-deployment.yaml`
- `k8s/grafana-service.yaml`
