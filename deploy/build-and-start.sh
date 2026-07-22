#!/usr/bin/env bash
# Compilar frontend + arrancar backend con PM2
# Ejecutar desde la raíz del proyecto en el servidor Lubuntu

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ ! -f backend/.env ]]; then
  echo "Falta backend/.env — copiá deploy/env.backend.example y completá los valores."
  exit 1
fi

# IP del servidor (para mostrar al final). Opcional: SERVER_IP=192.168.x.x
SERVER_IP="${SERVER_IP:-}"

echo "==> Instalando dependencias backend..."
cd "$ROOT/backend"
npm install --omit=dev

echo "==> Instalando dependencias frontend..."
cd "$ROOT/frontend"
npm install

echo "==> Compilando frontend (API relativa /api)..."
# Mismo host/puerto: el navegador llama a http://IP:4000/api/...
VITE_API_URL=/api npm run build

echo "==> Arrancando con PM2..."
cd "$ROOT/backend"
pm2 delete hospital-sgh 2>/dev/null || true
pm2 start src/server.js --name hospital-sgh
pm2 save
pm2 startup | tail -n 1 || true

echo ""
echo "Servidor en marcha."
if [[ -n "$SERVER_IP" ]]; then
  echo "Abrí en las PCs del hospital: http://${SERVER_IP}:4000"
else
  echo "Abrí en las PCs: http://IP-FIJA-DEL-SERVIDOR:4000"
fi
echo "Health check: http://IP:4000/api/health"
echo "Logs: pm2 logs hospital-sgh"
echo ""
