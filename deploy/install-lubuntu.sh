#!/usr/bin/env bash
# Instalación en PC servidor (Lubuntu / Ubuntu)
# Uso: bash deploy/install-lubuntu.sh

set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/hospital-system}"
NODE_MAJOR="${NODE_MAJOR:-20}"

echo "==> Directorio de la app: $APP_DIR"

echo "==> Actualizando sistema..."
sudo apt update
sudo apt install -y curl ca-certificates gnupg ufw postgresql postgresql-contrib

echo "==> Instalando Node.js ${NODE_MAJOR}.x..."
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | sudo -E bash -
  sudo apt install -y nodejs
fi
node -v
npm -v

echo "==> Instalando PM2 (proceso en segundo plano)..."
sudo npm install -g pm2

echo "==> Creando usuario/base PostgreSQL (si no existen)..."
# Ajustá usuario/clave/db si hace falta
DB_USER="${DB_USER:-hospital}"
DB_NAME="${DB_NAME:-hospital_db}"
DB_PASS="${DB_PASS:-hospital123}"

sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'" | grep -q 1 \
  || sudo -u postgres psql -c "CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASS}';"

sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" | grep -q 1 \
  || sudo -u postgres psql -c "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};"

sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};"

echo "==> Firewall: permitir puerto 4000..."
sudo ufw allow 4000/tcp || true
sudo ufw allow OpenSSH || true
# No forzamos enable por si no está activo; lo podés hacer a mano: sudo ufw enable

echo ""
echo "Listo lo básico."
echo "Siguiente:"
echo "  1) Copiá el proyecto a: $APP_DIR"
echo "  2) Creá backend/.env (ver deploy/env.backend.example)"
echo "  3) Importá el dump: bash deploy/import-db.sh /ruta/al/backup.dump"
echo "  4) bash deploy/build-and-start.sh"
echo ""
