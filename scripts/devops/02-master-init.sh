#!/usr/bin/env bash
set -e

# Run only on master node
MASTER_PRIVATE_IP=$(hostname -I | awk '{print $1}')

sudo kubeadm init \
  --apiserver-advertise-address=${MASTER_PRIVATE_IP} \
  --pod-network-cidr=192.168.0.0/16

mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config

# Install Calico CNI
kubectl apply -f https://raw.githubusercontent.com/projectcalico/calico/v3.28.0/manifests/calico.yaml

# Allow scheduling app workloads on master (required for your requested topology).
kubectl taint nodes --all node-role.kubernetes.io/control-plane- || true

# Label nodes for workload placement used by manifests
kubectl label nodes "$(hostname)" workload=app --overwrite

# Print join command for workers
kubeadm token create --print-join-command
