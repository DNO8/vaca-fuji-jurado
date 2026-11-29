# VACA · Coordinación de emergencias

[Demo pública para Team1](https://vaca-fuji-jurado.vercel.app/) · Avalanche Fuji C-Chain (43113).

Un vecino vota por agua, alimentos o abrigo. La junta de vecinos deriva la prioridad y la fundación confirma que se hace cargo. Aceptar una solicitud no certifica que se haya entregado ayuda.

- En **Sector Costero → Ensayar sin billetera**, prueba los tres pasos sin enviar transacciones. **Sector Interior** muestra el caso no habilitado.
- En **Votar en Fuji**, una billetera compatible puede firmar un voto de prueba. Usa solo una cuenta de Fuji con tAVAX. El servidor verifica la transacción y su evento; nunca recibe ni guarda claves.
- **Ver un ejemplo real en Snowtrace** enlaza una ronda de tres pasos ya finalizada, distinta del voto con Core. El modo de firma patrocinada de VACA no está habilitado en esta copia pública.

## Demo para el jurado: voto en Fuji sin conectar una billetera

1. Abre la [vista de evaluación](https://vaca-gobernanza-react-preview-hkoqb8t8y.vercel.app/?_vercel_share=15cV2FzkbNMoCg1HsifeLAkDBabkNSII). No necesitas iniciar sesión en Vercel ni conectar una billetera.
2. Entra a **Sector Costero → Votar en Fuji → Billetera de VACA** e ingresa un código disponible.
3. Elige una prioridad y confirma el voto. Después firma la derivación de la junta y la aceptación de la fundación. Comprueba el estado si una transacción sigue pendiente. Cada paso confirmado muestra un enlace a Snowtrace.

Cada código permite **una ronda de tres pasos**. Si muestra «Recorrido completado», usa otro. Solo se usa AVAX de prueba; no se mueve dinero real. La aceptación deja constancia de un compromiso, no de la entrega de ayuda.

**Vigencia:** hasta el lunes 30 de noviembre de 2026 a las **20:28**, hora de Santiago. Si se agotan o vencen, la [demo pública sin firma](https://vaca-fuji-jurado.vercel.app/) y los comprobantes de abajo siguen disponibles.

| Ronda | Código |
| --- | --- |
| 1 | `ec1cc7eae83578a5ed306b1e00e177b6c9b1f1703e486451` |
| 2 | `372e9458982c4491aaa9fc6bef0385b33db096bd8a8e3234` |
| 3 | `7432ffb0dcdd18427bcc9ddd1aa869c91b7ac9616de3d8e6` |
| 4 | `3f5a54c6d89cfa452234285bc75a366bea99200cd5888b7b` |
| 5 | `82b2dc484f32e793a25976b926ad9a94911aaf16bafde772` |

## Comprobantes

- [Contrato del voto conectado](https://testnet.snowtrace.io/address/0xB316201f97E1DcDb866Cca301508d562ddC966cA) y [voto por agua con Core](https://testnet.snowtrace.io/tx/0xa35ed0a8e07329ef9fb7c7368cf1d5cebe09299898ccfc042b802d5425e65eb0).
- [Contrato de la ronda histórica](https://testnet.snowtrace.io/address/0x45c07b8abe233405fcbfd82e279884af2de2f13c): [voto](https://testnet.snowtrace.io/tx/0x7e74b08ac0cc68563a3561ca99453477014c59537f8bf65446307ec1d875c468), [derivación](https://testnet.snowtrace.io/tx/0x3a4156c09d68b60cd233317faa01aad172b5973ba438635250262ea13c79ab95) y [aceptación](https://testnet.snowtrace.io/tx/0x6a83b0a61011d34a4f6d70900068af07b746ae34a147c3312ccb878d4de831af).

## Código de la demo

`public/` contiene los archivos web desplegados, incluido el build de React, los recursos visuales y el módulo del mapa. Conserva [el aviso de React Bits](public/react-bits-license.txt), incluido como parte de esta aplicación. `api/` contiene las funciones públicas de solo lectura, sin el backend privado. Esta instantánea no incluye el código fuente de los contratos Solidity; sus direcciones y transacciones de Fuji están enlazadas arriba.

Para ver la interacción local, ejecuta `python3 -m http.server 8080 --directory public` y abre `http://localhost:8080/`. Para habilitar las consultas a Fuji, usa el entorno Node indicado en `package.json` y sirve también las funciones Vercel de `api/`. No se requieren variables de entorno para esta versión. VACA en Avalanche es una demo separada de VACA en Stellar.
