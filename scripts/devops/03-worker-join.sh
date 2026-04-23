#!/usr/bin/env bash
set -e

if [ -z "${1:-}" ]; then
  echo "Usage:"
  echo "  ./03-worker-join.sh \"kubeadm join <MASTER_PRIVATE_IP>:6443 --token <TOKEN> --discovery-token-ca-cert-hash sha256:<HASH>\""
  exit 1
fi

sudo bash -lc "$1"
echo "Worker joined successfully."
