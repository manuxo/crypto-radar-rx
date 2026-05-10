#!/bin/zsh

# Configuración
URL="http://localhost:3000/wallet"
TOTAL_REQUESTS=10
PAYLOAD='{"amount": 10}'

echo "🚀 Disparando $TOTAL_REQUESTS peticiones POST simultáneas..."
echo "Cuerpo: $PAYLOAD"
echo "------------------------------------------------------------------"

for i in {1..$TOTAL_REQUESTS}
do
   # Usamos -X POST y -d para el body, además de -H para especificar JSON
   curl -s -X POST "$URL" \
        -H "Content-Type: application/json" \
        -d "$PAYLOAD" \
        -w "\n[Request $i] Status: %{http_code} | Tiempo: %{time_total}s" \
        & 
done

# Esperar a que terminen todos los procesos en segundo plano
wait

echo "\n------------------------------------------------------------------"
echo "✅ Prueba finalizada."