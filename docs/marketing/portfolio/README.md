# Capturas para portfolio — Wealthspace

Imágenes pensadas para un carrusel / scroll del portfolio **sin que el visitante inicie sesión**.

## Archivos generados

| Archivo | Qué muestra | Por qué encaja en portfolio |
| ------- | ----------- | ---------------------------- |
| `../screenshots/01-landing.png` | Home pública | Marca y propuesta de valor |
| `../screenshots/02-login.png` | Inicio de sesión | Producto real, UI actual |
| `../screenshots/03-dashboard.png` | Panel | Vista global del mes |
| `../screenshots/04-espacio-compartido-resumen.png` | Resumen del espacio compartido | Caso de uso hogar/pareja |
| `../screenshots/05-gastos-compartidos.png` | Listado de gastos compartidos | Core del producto |
| `../screenshots/06-saldos.png` | Quién debe a quién | Diferenciador frente a apps genéricas |
| `../screenshots/07-consumo-presupuestos.png` | Informe consumo y presupuestos (vista inicial, sin scroll) | Título de la ruta, navegación y bloque «Consumo del mes» |
| `../screenshots/08-consumo-presupuestos-presupuesto.png` | Misma ruta con scroll a la tarjeta de presupuesto | Barra de progreso, tope y disponible |
| `../screenshots/09-cuentas.png` | Cuentas del espacio | Estructura por espacios |

Los datos de demo usan nombres ficticios (Ana, Carlos, «Piso compartido», «Cena del viernes»). No incluir capturas de **Ajustes** ni correos reales.

## Regenerar en local

Requisitos: Postgres (`docker compose up -d`), API en `:3001` (`NEXT_PUBLIC_API_URL` en `apps/web/.env.local`).

El comando hace **`next build`** con `NEXT_PUBLIC_API_URL=http://localhost:3010` y proxy a la API en `:3001`, y arranca **`next start`** en el puerto `3010` (sin el indicador «N» de desarrollo). No hace falta tener `pnpm dev` en marcha; solo la API en `:3001`.

```bash
# Desde la raíz del monorepo
pnpm --filter @wealthspace/web run capture:portfolio
```

Salida: `docs/marketing/screenshots/*.png` (1440×900).

## Capturas opcionales (añadir a mano o ampliar el script)

- Formulario **nuevo gasto compartido** (`/spaces/:id/expenses/new`)
- **Liquidaciones** con al menos un pago registrado
- **Registro** (`/register`)
- Vista **móvil** (viewport 390×844) para el mismo set

## Uso en el repo del portfolio

Copia los PNG al proyecto del portfolio (p. ej. `public/projects/wealthspace/`) y referencia rutas estáticas en el componente de scroll.