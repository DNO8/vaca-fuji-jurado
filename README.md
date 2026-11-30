# VACA · Coordinación de emergencias

[Demo pública para Team1](https://vaca-fuji-jurado.vercel.app/) · Avalanche Fuji C-Chain (43113).

Un vecino vota por agua, alimentos o abrigo. La junta de vecinos deriva la prioridad y la fundación confirma que se hace cargo. Aceptar una solicitud no certifica que se haya entregado ayuda.

- En **Sector Costero → Ensayar sin billetera**, prueba los tres pasos sin enviar transacciones. **Sector Interior** muestra el caso no habilitado.
- En **Votar en Fuji**, una billetera compatible puede firmar un voto de prueba. Usa solo una cuenta de Fuji con tAVAX. El servidor verifica la transacción y su evento; nunca recibe ni guarda claves.
- **Resultados** lee los votos finalizados de los dos contratos Fuji que usa la demo. No suma ensayos, derivaciones ni aceptaciones. Se actualiza automáticamente y permite actualizar a mano.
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

## Invitación para usar mi billetera Fuji

Para probar **los tres pasos con tu propia billetera**, pide al equipo de VACA un código asignado a tu **dirección pública `0x…` de Avalanche Fuji**, por el mismo canal por el que recibiste la demo. Recibirás el código y el enlace a la vista que lo acepta. No compartas tu frase de recuperación ni tu clave privada.

En esa vista, abre **Sector Costero → Votar en Fuji → Mi billetera Fuji**, ingresa tu código y conecta la misma cuenta. Tu billetera firma solo el voto; la junta y la fundación firman los pasos siguientes. Los cinco códigos de arriba son exclusivos de **Billetera de VACA** y no sirven en este modo.

Si solo quieres probar un voto con tu propia billetera **sin pedir un código**, usa [la demo pública](https://vaca-fuji-jurado.vercel.app/) y elige **Mi billetera Fuji**. Ese recorrido registra el voto, no el circuito de tres pasos.

## Comprobantes

En el Sector Costero puedes elegir **Alimentos**, **Agua** o **Abrigo**. Se registra una prioridad por ronda; el ensayo permite volver a probar las tres por separado.

- **Ronda de Abrigo (video de pitch):** [voto del vecino](https://testnet.snowtrace.io/tx/0x4e4017db8f0d32dd44a7c88a961528632107249d3b7b4f131644456af9e11e3e) y [derivación de la junta](https://testnet.snowtrace.io/tx/0xda65cafb098ee446dd00f51fbd29859b72650ccb86447e0b6c21b488864e87e3) confirmados. El video indica el estado de la aceptación al grabarse. Las rondas completas por Agua están documentadas abajo.
- [Contrato de la demo de evaluación](https://testnet.snowtrace.io/address/0xb40ab397b68612200edc24dd0687a598451a0bc1). Rondas completas ya verificadas:
  - Billetera de VACA desde la web: [voto](https://testnet.snowtrace.io/tx/0xc252d76597d592668e975f355fa5abd5f1cb2367b8d85de50a5deddb6ca02dec), [derivación](https://testnet.snowtrace.io/tx/0x6e54a48c96c9d4672756c0889b23e0e76a67bc8df1ff64f54e12a71daacd5f81) y [aceptación](https://testnet.snowtrace.io/tx/0x23af245f652a4e64b89b347a84f5a01f38c1b24855bfeec87f94b577aab5838a).
  - Billetera propia con una cuenta de prueba: [voto](https://testnet.snowtrace.io/tx/0xfdc5d62e5f93f0d0ed16e889c2a0a41173684ac4bf942192909d008c44ed3c65), [derivación](https://testnet.snowtrace.io/tx/0x468ac16bc2c990f11e0434d63d5e83da49bb8dab9d25d92f8bc19af95a362f2b) y [aceptación](https://testnet.snowtrace.io/tx/0x5787fbbc896d7db0b9b4729f29f1ff7305a6e2797b05d0743e94c23e50c1bd8b).
- [Contrato del voto conectado](https://testnet.snowtrace.io/address/0xB316201f97E1DcDb866Cca301508d562ddC966cA) y [voto por agua con Core](https://testnet.snowtrace.io/tx/0xa35ed0a8e07329ef9fb7c7368cf1d5cebe09299898ccfc042b802d5425e65eb0).
- [Contrato de la ronda histórica](https://testnet.snowtrace.io/address/0x45c07b8abe233405fcbfd82e279884af2de2f13c): [voto](https://testnet.snowtrace.io/tx/0x7e74b08ac0cc68563a3561ca99453477014c59537f8bf65446307ec1d875c468), [derivación](https://testnet.snowtrace.io/tx/0x3a4156c09d68b60cd233317faa01aad172b5973ba438635250262ea13c79ab95) y [aceptación](https://testnet.snowtrace.io/tx/0x6a83b0a61011d34a4f6d70900068af07b746ae34a147c3312ccb878d4de831af).

## Verificación para el jurado · AVAXSKILLS

1. Abre la [demo pública](https://vaca-fuji-jurado.vercel.app/), elige **Sector Costero** y selecciona **Billetera de VACA**. El formulario acepta el código que figura en este README y abre la vista de evaluación. Allí selecciona Sector Costero para firmar; la web pública no custodia claves.
2. Para revisar evidencia sin código ni billetera, abre los comprobantes de arriba. También puedes validarlos directamente contra el RPC de Fuji C-Chain (43113) con Node.js 22 o superior:

   ```sh
   node scripts/verify-fuji-receipts.mjs
   ```

   El script es de solo lectura: comprueba éxito y finalidad, contrato emisor, evento por etapa, orden, prioridad compartida y firmantes distintos. La muestra incluye **dos rondas de Agua completas** y **voto + derivación de Abrigo**; no presenta una aceptación de Abrigo como confirmada.

- [Frontend UX](https://avaxskills.com/frontend-ux/SKILL.md): ensayo, billetera propia y billetera patrocinada son rutas distintas. El voto propio exige Fuji; la interfaz distingue una firma pendiente de una transacción con comprobante.
- [Contract Verification](https://avaxskills.com/contract-verification/SKILL.md): el código publicado se recompiló y coincidió con la entrada de despliegue y con el bytecode de Fuji, incluidos los argumentos inmutables. Es una comprobación independiente; la fuente aún no figura como verificada en Snowtrace.
- [Security](https://avaxskills.com/security/SKILL.md) y [QA](https://avaxskills.com/qa/SKILL.md): el contrato separa los roles, valida el plazo e impide avanzar fuera de orden. Se probaron ambos recorridos, expiración y doble clic en red local de pruebas. La demo usa roles y zonas ficticios: no certifica identidad, entrega de ayuda ni preparación para mainnet.

## Código de la demo

`public/` contiene los archivos web desplegados, incluido el build de React, los recursos visuales y el módulo del mapa. Conserva [el aviso de React Bits](public/react-bits-license.txt), incluido como parte de esta aplicación. `api/` contiene las funciones públicas de solo lectura, sin el backend privado. El código fuente del contrato de evaluación está en `contracts/`.

### Contrato de la demo en Fuji

- [Fuente Solidity: `VacaFujiRounds.sol`](contracts/VacaFujiRounds.sol) · [contrato en Snowtrace](https://testnet.snowtrace.io/address/0xb40ab397b68612200edc24dd0687a598451a0bc1) · [transacción de despliegue](https://testnet.snowtrace.io/tx/0x49dcb9aaf7dfdad71597b18f19f8f851d6231cf4130292a981de4ae96b9b6a25).
- Compilación reproducible: `solc 0.8.28+commit.7893614a`, ruta de entrada en Standard JSON `VacaFujiRounds.sol`, optimizador activado con `200` ejecuciones, `evmVersion: cancun`, sin `viaIR` ni ajustes de metadatos personalizados. El constructor recibe cuatro direcciones públicas en este orden: coordinador, patrocinador, junta y fundación.
- La compilación coincide con la entrada de la transacción de despliegue al añadir los argumentos del constructor. También coincide con el código desplegado al considerar los valores inmutables del constructor. Keccak-256 del bytecode desplegado: `0x9df6e532df4c09650942225f091b194662be16bec5ff92c126222f4d6e2debc0`.
- El contrato impone los roles y el orden de los tres pasos. Es una demo de testnet: no verifica la identidad o residencia de los participantes ni certifica una entrega. Los otros contratos enlazados son versiones distintas.

Para ver la interacción local, ejecuta `python3 -m http.server 8080 --directory public` y abre `http://localhost:8080/`. Para habilitar las consultas a Fuji, usa el entorno Node indicado en `package.json` y sirve también las funciones Vercel de `api/`. No se requieren variables de entorno para esta versión. VACA en Avalanche es una demo separada de VACA en Stellar.
