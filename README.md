# VACA · Coordinación de emergencias

[Demo pública para Team1](https://vaca-fuji-jurado.vercel.app/) · Avalanche Fuji C-Chain (chain ID 43113).

Los vecinos eligen una prioridad de ayuda, la junta deriva la solicitud y una fundación confirma que se hace cargo. El ensayo reproduce los tres pasos en un escenario ficticio. Aceptar una solicitud **no** certifica una entrega.

## Probar

1. Abre Sector Costero y elige Alimentos, Agua o Abrigo.
2. Simula el voto, la derivación y la aceptación. Sector Interior muestra el caso no habilitado.
3. Abre los comprobantes reales en Snowtrace. Tu ensayo no genera transacciones ni necesita billetera.

## Evidencia en Fuji

**Ronda histórica de tres pasos** · [Contrato](https://testnet.snowtrace.io/address/0x45c07b8abe233405fcbfd82e279884af2de2f13c) · [Voto](https://testnet.snowtrace.io/tx/0x7e74b08ac0cc68563a3561ca99453477014c59537f8bf65446307ec1d875c468) · [Derivación](https://testnet.snowtrace.io/tx/0x3a4156c09d68b60cd233317faa01aad172b5973ba438635250262ea13c79ab95) · [Aceptación](https://testnet.snowtrace.io/tx/0x6a83b0a61011d34a4f6d70900068af07b746ae34a147c3312ccb878d4de831af).

**Otra prueba, con Core** · [Contrato](https://testnet.snowtrace.io/address/0xB316201f97E1DcDb866Cca301508d562ddC966cA) · [Voto por agua](https://testnet.snowtrace.io/tx/0xa35ed0a8e07329ef9fb7c7368cf1d5cebe09299898ccfc042b802d5425e65eb0). No corresponde a la ronda de tres pasos.

## Código y alcance

Esta copia pública estática contiene el código que corre en la URL del jurado: HTML, CSS y JavaScript sin dependencias. No firma transacciones, no incluye el backend patrocinado ni espera claves, códigos de invitación o variables de entorno. Los enlaces de Snowtrace apuntan a las transacciones ya confirmadas. La app es independiente de VACA en Stellar.

Para ejecutarla localmente, corre `python3 -m http.server 8080 --directory public` y abre `http://localhost:8080/`.