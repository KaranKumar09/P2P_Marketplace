#!/usr/bin/env bash
set -e

if [ -z "${1:-}" ]; then
  echo "Usage:"
  echo "  ./scripts/devops/04-master-deploy-all.sh <MASTER_PUBLIC_IP>"
  exit 1
fi

MASTER_PUBLIC_IP="$1"

if [ ! -f "k8s/secret.yaml" ]; then
  echo "k8s/secret.yaml not found."
  echo "Create it from template first:"
  echo "  cp k8s/secret.example.yaml k8s/secret.yaml"
  echo "  vi k8s/secret.yaml"
  exit 1
fi

sed -i "s|MASTER_PUBLIC_IP|${MASTER_PUBLIC_IP}|g" k8s/configmap.yaml

kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/hpa.yaml

kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

kubectl apply -f k8s/monitoring-namespace.yaml
kubectl apply -f k8s/prometheus-configmap.yaml
kubectl apply -f k8s/prometheus-deployment.yaml
kubectl apply -f k8s/prometheus-service.yaml
kubectl apply -f k8s/grafana-deployment.yaml
kubectl apply -f k8s/grafana-service.yaml

echo "Deployment complete."
echo "App:        http://${MASTER_PUBLIC_IP}:30080"
echo "Prometheus: http://<WORKER1_PUBLIC_IP>:30090"
echo "Grafana:    http://<WORKER2_PUBLIC_IP>:30300"
