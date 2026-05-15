# @hanix.io/business

SDK oficial de Node.js para la **Hanix Business API**: órdenes de pago con autenticación HMAC-SHA256.

## Instalación

```bash
npm install @hanix.io/business
# o
pnpm add @hanix.io/business
```

## Requisitos

- Node.js 22.12+
- `apiKey` del comercio (secreto HMAC; no se envía en las solicitudes)
- `merchantId` (UUID del comercio)

El SDK usa por defecto `https://api.hanix.io/api/v1` (mismo endpoint que `merchants_business_api_url`).

## Uso

```typescript
import { HanixBusinessClient } from '@hanix.io/business';

const client = new HanixBusinessClient({
  merchantId: process.env.HANIX_MERCHANT_ID!,
  apiKey: process.env.HANIX_API_KEY!,
});

const order = await client.createPaymentOrder({
  merchant_reference: 'pedido-1001',
  amount_in_cents: 15000,
  currency_id: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
  country_id: 'yyyyyyyy-yyyy-yyyy-yyyy-yyyyyyyyyyyy',
  description: 'Suscripción mensual',
  customer_email: 'cliente@ejemplo.com',
});

console.log(order.payment_url);

const listed = await client.listPaymentOrders({
  status: 'pending',
  page: 1,
  limit: 20,
});

const one = await client.getPaymentOrder(order.id);

const attempts = await client.listPaymentOrderAttempts(order.id, {
  status: 'succeeded',
});
```

## Seguridad

- La firma se calcula como `HMAC-SHA256(apiKey, timestamp + rawBody)` en hexadecimal, igual que el servidor Hanix.
- El cuerpo JSON se serializa con **claves ordenadas** (`stableStringify`) para que la firma coincida con los bytes enviados.
- Las solicitudes van siempre a `https://api.hanix.io/api/v1`.
- La `apiKey` no aparece en cabeceras, logs del SDK ni mensajes de error.
- Usa variables de entorno o un gestor de secretos; nunca commits la clave.

## Errores

```typescript
import {
  HanixBusinessError,
  HanixBusinessNetworkError,
  HanixBusinessConfigError,
} from '@hanix.io/business';

try {
  await client.getPaymentOrder('...');
} catch (error) {
  if (error instanceof HanixBusinessError) {
    console.error(error.status, error.message);
  }
}
```

## Desarrollo local

Instala y verifica desde `sdks/hanix-business` (paquete aislado del monorepo):

```bash
cd sdks/hanix-business
pnpm install
pnpm verify
```

### Política pnpm (cadena de suministro)

Igual que el repo Hanix (`pnpm-workspace.yaml` en esta carpeta):

- Versiones con al menos **7 días** en el registro (`minimumReleaseAge`).
- `trustPolicy: no-downgrade` y sin dependencias exóticas en subdeps.
- **`strictDepBuilds`**: ningún paquete ejecuta scripts de instalación/postinstall; no hay `allowBuilds` porque las deps (TypeScript, `@types/node`) no lo requieren.
- Build con `tsc`; tests con `node:test` (compilan a `.test-dist/`, sin `esbuild`/`vitest`).

Parches urgentes: `pnpm audit --fix=update` o exclusiones puntuales en `minimumReleaseAgeExclude`.

## Publicar en npm

```bash
npm publish
```

Ajusta `name`, `repository` y versión en `package.json` antes de publicar.
