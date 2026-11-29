# VACA · Coordinación de emergencias

[Demo pública para Team1](https://vaca-fuji-jurado.vercel.app/) · Avalanche Fuji C-Chain (43113).

Un vecino vota por agua, alimentos o abrigo. La junta de vecinos deriva la prioridad y la fundación confirma que se hace cargo. Aceptar una solicitud no certifica que se haya entregado ayuda.

- En **Sector Costero → Ensayar sin billetera**, prueba los tres pasos sin enviar transacciones. **Sector Interior** muestra el caso no habilitado.
- En **Votar en Fuji**, una billetera compatible puede firmar un voto de prueba. Usa solo una cuenta de Fuji con tAVAX. El servidor verifica la transacción y su evento; nunca recibe ni guarda claves.
- **Ver un ejemplo real en Snowtrace** enlaza una ronda de tres pasos ya finalizada, distinta del voto con Core. El modo de firma patrocinada de VACA no está habilitado en esta copia pública.

## Comprobantes

- [Contrato del voto conectado](https://testnet.snowtrace.io/address/0xB316201f97E1DcDb866Cca301508d562ddC966cA) y [voto por agua con Core](https://testnet.snowtrace.io/tx/0xa35ed0a8e07329ef9fb7c7368cf1d5cebe09299898ccfc042b802d5425e65eb0).
- [Contrato de la ronda histórica](https://testnet.snowtrace.io/address/0x45c07b8abe233405fcbfd82e279884af2de2f13c): [voto](https://testnet.snowtrace.io/tx/0x7e74b08ac0cc68563a3561ca99453477014c59537f8bf65446307ec1d875c468), [derivación](https://testnet.snowtrace.io/tx/0x3a4156c09d68b60cd233317faa01aad172b5973ba438635250262ea13c79ab95) y [aceptación](https://testnet.snowtrace.io/tx/0x6a83b0a61011d34a4f6d70900068af07b746ae34a147c3312ccb878d4de831af).

## Código de la demo

`public/` contiene los archivos web desplegados, incluido el build de React, los recursos visuales y el módulo del mapa. Conserva [el aviso de React Bits](public/react-bits-license.txt), incluido como parte de esta aplicación. `api/` contiene las funciones públicas de solo lectura, sin el backend privado. Esta instantánea no incluye el código fuente de los contratos Solidity; sus direcciones y transacciones de Fuji están enlazadas arriba.

Para ver la interacción local, ejecuta `python3 -m http.server 8080 --directory public` y abre `http://localhost:8080/`. Para habilitar las consultas a Fuji, usa el entorno Node indicado en `package.json` y sirve también las funciones Vercel de `api/`. No se requieren variables de entorno para esta versión. VACA en Avalanche es una demo separada de VACA en Stellar.
