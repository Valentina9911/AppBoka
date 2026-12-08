# BOKA · Sistema de gestión operativa para restaurantes
Enlace: https://boka-pos.vercel.app/empleados
<img width="1892" height="982" alt="image" src="https://github.com/user-attachments/assets/8148d3ab-3bc8-4c48-8095-99fd9df7d233" />

BOKA es un sistema web de punto de venta (POS) y gestión de mesas desarrollado para la heladería-restaurante **Manjar de Reyes** (Gachancipá, Cundinamarca). Reemplaza las comandas de papel y las hojas de cálculo por un flujo digital que conecta a meseros, cocina y caja dentro de la red local del establecimiento.

> Proyecto académico del curso **Proyecto de Software**, Ingeniería de Software Virtual, Corporación Universitaria Iberoamericana (2026).

- **Prototipo funcional (Actividad 4):** https://valentina9911.github.io/AppBoka/
- **Diseño en Figma:** https://www.figma.com/design/pGSxIByY6XSna6R6RNsrbd/Untitled

---

## Contenido

1. [Problema que resuelve](#problema-que-resuelve)
2. [Funcionalidades](#funcionalidades)
3. [Tecnologías](#tecnologías)
4. [Arquitectura](#arquitectura)
5. [Estructura del repositorio](#estructura-del-repositorio)
6. [Instalación](#instalación)
7. [Uso en la red local del restaurante](#uso-en-la-red-local-del-restaurante)
8. [Roles y permisos](#roles-y-permisos)
9. [API](#api)
10. [Base de datos y migraciones](#base-de-datos-y-migraciones)
11. [Buenas prácticas aplicadas](#buenas-prácticas-aplicadas)
12. [Estado del proyecto](#estado-del-proyecto)
13. [Documentación](#documentación)
14. [Equipo](#equipo)

---

## Problema que resuelve

En Manjar de Reyes (8 mesas, 5 trabajadores) los pedidos se anotan en papel, los cambios se comunican a cocina de forma verbal y las ventas se controlan en Excel. Esto provoca:

- pedidos mal preparados o confundidos entre mesa y para llevar;
- modificaciones y cancelaciones que no llegan a cocina;
- productos consumidos que no se cobran y descuadres en el cierre de caja.

BOKA centraliza mesas, pedidos, comandas, cobros y caja en un solo sistema con registro de cada operación.

## Funcionalidades

| Módulo | Qué permite |
|---|---|
| **Seguridad** | Inicio de sesión con usuario y contraseña, sesiones con JWT y permisos por rol validados en el servidor. |
| **Mesas** | Mapa de mesas con estados *disponible*, *ocupada*, *reservada* y *mantenimiento*; transferir y unir cuentas. |
| **Catálogo** | Productos, categorías, precios y modificadores (sabores, adiciones); indica qué categorías se envían a cocina. |
| **Pedidos (POS)** | Abrir cuentas por mesa o para llevar, agregar productos con notas y modificadores, editar y anular ítems. |
| **Cocina** | Pantalla de comandas que se actualiza cada 5 s, estados *pendiente → preparando → listo → entregado* e impresión de comandas. |
| **Cobros** | Pagos combinados (efectivo, tarjeta, Nequi, Daviplata, transferencia), división de cuentas, propina voluntaria, descuentos solo por administrador y cálculo del cambio. |
| **Caja** | Apertura de turno, ingresos y egresos, arqueo y cierre con la diferencia entre el efectivo esperado y el contado. |
| **Reportes** | Ventas del día, historial de ventas con anulación autorizada e historial de cierres de caja. |
| **Comprobantes** | Comprobante interno en pantalla o en impresora térmica de 80 mm (no es factura electrónica). |

> BOKA **no procesa pagos bancarios**: solo registra el valor y el medio de pago que el cajero verificó por fuera del sistema.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Lenguaje | **TypeScript** (orientado a objetos) en servidor y cliente |
| Servidor | Node.js 20+, Express 4, `pg`, `jsonwebtoken`, `bcryptjs`, `node-thermal-printer` |
| Cliente | React 19, Vite, React Router, Zustand, Axios, Tailwind CSS, lucide-react |
| Base de datos | PostgreSQL 16+ (probado con la versión 18) |
| Control de versiones | Git y GitHub (ramas por integrante y pull requests) |

## Arquitectura

Arquitectura **cliente-servidor** en la red local. El servidor se organiza por módulos y en tres capas:

```text
Navegador (caja · meseros · cocina)
        │  HTTP/JSON + token JWT
        ▼
  *.routes.ts      → autenticar (JWT) → autorizar('permiso')
  *Controller      → valida la petición y arma la respuesta
  *Service         → reglas de negocio y transacciones
        │
        ▼
   PostgreSQL            Impresoras térmicas (caja / cocina)
```

Principios de POO usados en el código:

- **Clases**: 13 servicios (`CuentasService`, `VentasService`, `CajaService`…) y 12 controladores.
- **Herencia**: `AppError extends Error`, `AuthRequest extends Request`, `MesaEstado extends Mesa`.
- **Encapsulamiento**: métodos `private` (`CajaService.adjuntarDetallesAlTurno`) y atributos `readonly` (`AppError.statusCode`).
- **Abstracción**: interfaces y DTO en `Backend/src/types/index.ts`.
- **Polimorfismo**: manejo de errores según el tipo (`instanceof AppError`, `TokenExpiredError`…).

## Estructura del repositorio

```text
AppBoka/
├── Backend/
│   ├── scripts/migrar.cjs        # ejecutor de migraciones
│   └── src/
│       ├── server.ts             # arranque y cierre ordenado
│       ├── app.ts                # Express y registro de rutas /api
│       ├── config/database.ts    # pool de PostgreSQL
│       ├── middlewares/          # auth (JWT), rbac (permisos), errores
│       ├── modules/<módulo>/     # *.routes.ts · *.controller.ts · *.service.ts
│       ├── types/index.ts        # interfaces y DTO
│       └── utils/AppError.ts
├── Frontend/
│   └── src/
│       ├── pages/                # Auth, Mesas, POS, Cocina, Caja, Inventario, ventas, Admin…
│       ├── components/           # ventanas modales reutilizables
│       ├── store/                # estado de sesión y del POS (Zustand)
│       └── services/api.ts       # cliente HTTP con el token
├── database/migrations/          # 002_… a 013_… (SQL)
└── docs/                         # prototipo de la Actividad 4 (GitHub Pages)
```

## Instalación

### Requisitos

- [Node.js](https://nodejs.org/) 20 o superior (incluye npm)
- [PostgreSQL](https://www.postgresql.org/download/) 16 o superior (pgAdmin es opcional)
- [Git](https://git-scm.com/)

### 1. Clonar el repositorio

```powershell
git clone https://github.com/Valentina9911/AppBoka.git
cd AppBoka
```

### 2. Crear la base de datos vacía

Desde pgAdmin o `psql`:

```sql
CREATE DATABASE boka_demo;
```

Las tablas las crean las migraciones; no hace falta importar ningún archivo SQL.

### 3. Configurar el servidor

```powershell
Copy-Item "Backend\.env.example" "Backend\.env"
```

Edita `Backend/.env`:

| Variable | Ejemplo | Descripción |
|---|---|---|
| `NODE_ENV` | `development` | Entorno de ejecución |
| `PORT` | `3000` | Puerto de la API |
| `DB_HOST` / `DB_PORT` | `localhost` / `5432` | Ubicación de PostgreSQL |
| `DB_NAME` | `boka_demo` | Nombre de la base de datos |
| `DB_USER` / `DB_PASSWORD` | *(tus credenciales)* | Usuario de PostgreSQL |
| `JWT_SECRET` | *(cadena larga y aleatoria)* | Clave para firmar las sesiones |
| `JWT_EXPIRES_IN` | `8h` | Duración de la sesión (un turno) |
| `PRINTER_CAJA_INTERFACE` | `//localhost/POS80` | *Opcional.* Impresora de caja |
| `PRINTER_COCINA_INTERFACE` | `tcp://192.168.1.100` | *Opcional.* Impresora de cocina |

> `Backend/.env` está en `.gitignore`: **nunca lo subas al repositorio**.

### 4. Instalar dependencias y crear las tablas

```powershell
cd Backend
npm install
npm run migrate
cd ..\Frontend
npm install
```

### 5. Iniciar el sistema

En dos terminales:

```powershell
cd Backend
npm run dev
```

```powershell
cd Frontend
npm run dev
```

| Servicio | Dirección |
|---|---|
| Interfaz | http://localhost:5173 |
| API | http://localhost:3000/api |
| Estado del servidor | http://localhost:3000/health |

### 6. Primer ingreso

La migración `002_acceso.sql` crea el usuario administrador de demostración **`admin_demo`** (su contraseña inicial está en esa migración). Con él se crean los usuarios reales y se les asignan roles desde **Empleados** y **Roles y Permisos**.

> Antes de usar BOKA en el restaurante, cambia o desactiva el usuario de demostración.

### Scripts disponibles

| Carpeta | Comando | Acción |
|---|---|---|
| `Backend` | `npm run dev` | Servidor en modo desarrollo con recarga automática |
| `Backend` | `npm run build` / `npm start` | Compila a `dist/` y ejecuta la versión compilada |
| `Backend` | `npm run migrate` | Aplica las migraciones pendientes |
| `Frontend` | `npm run dev` | Interfaz en modo desarrollo, accesible en la red local |
| `Frontend` | `npm run build` | Genera la versión de producción en `dist/` |
| `Frontend` | `npm run lint` | Revisa el código con ESLint |

## Uso en la red local del restaurante

BOKA no necesita internet: funciona en la red Wi-Fi o cableada del local.

1. Instala BOKA en el computador de caja y asígnale una **IP fija** en el router (por ejemplo `192.168.1.10`).
2. Permite los puertos **3000** y **5173** en el firewall de Windows, solo para redes privadas.
3. Inicia el servidor y la interfaz (`npm run dev` ya expone la interfaz en la red).
4. Desde el celular del mesero o la tableta de cocina, abre `http://192.168.1.10:5173`.

La interfaz detecta sola la dirección del servidor (`window.location.hostname`), así que no hay que configurar nada en cada dispositivo.

**Respaldo recomendado:** copia diaria de la base de datos en un medio externo.

```powershell
pg_dump -U postgres -F c -f "D:\respaldos\boka_$(Get-Date -Format yyyyMMdd).backup" boka_demo
```

## Roles y permisos

Los permisos se validan **en el servidor** en cada petición (middleware `autorizar`), no solo ocultando botones.

| Funcionalidad | Super Admin | Cajero | Mesero | Cocina |
|---|:-:|:-:|:-:|:-:|
| Ver y cambiar estado de mesas | ✔ | ✔ | ✔ | — |
| Registrar y modificar pedidos | ✔ | ✔ | ✔ | — |
| Ver comandas de cocina | ✔ | — | ✔ | ✔ |
| Actualizar estado de preparación | ✔ | — | — | ✔ |
| Administrar catálogo y precios | ✔ | — | — | — |
| Cobrar y abrir/cerrar caja | ✔ | ✔ | — | — |
| Aplicar descuentos y anular ventas | ✔ | — | — | — |
| Administrar usuarios y roles | ✔ | — | — | — |

Los permisos de cada rol se pueden ajustar desde la pantalla **Roles y Permisos**.

## API

Todas las rutas empiezan por `/api`, usan JSON y (excepto el login) requieren el encabezado `Authorization: Bearer <token>`. Las respuestas tienen la forma:

```json
{ "success": true, "message": "...", "data": { }, "statusCode": 200 }
```

| Método | Ruta | Permiso | Descripción |
|---|---|---|---|
| POST | `/auth/login` | — | Inicia sesión y devuelve el token |
| GET | `/auth/perfil` | sesión | Datos, roles y permisos del usuario |
| GET | `/mesas` | `mesas:ver` | Mapa de mesas con su cuenta abierta |
| PATCH | `/mesas/:id/estado` | `mesas:cambiar_estado` | Cambia el estado de una mesa |
| POST | `/cuentas` | `ventas:crear` | Abre una cuenta (mesa o para llevar) |
| POST | `/cuentas/:id/items/bulk` | `ventas:crear` | Agrega productos al pedido |
| PATCH / DELETE | `/cuentas/:id/items/:itemId` | `ventas:editar` | Modifica o anula un producto |
| POST | `/cuentas/:id/transferir` · `/unir` · `/dividir` | `ventas:editar` | Traslada, une o divide cuentas |
| GET | `/cocina/pedidos` | `cocina:ver` | Comandas pendientes agrupadas por cuenta |
| PATCH | `/cocina/items/:id/estado` | `cocina:actualizar` | Avanza el estado de preparación |
| POST | `/ventas/pagar` · `/ventas/pago-rapido` | `ventas:crear` | Registra el cobro con uno o varios medios de pago |
| POST | `/ventas/:id/anular` | clave de administrador | Anula una venta con motivo |
| POST | `/caja/abrir` · `/caja/movimiento` · `/caja/cerrar` | `caja:*` | Turno, movimientos y arqueo |
| POST / PUT / DELETE | `/productos` · `/categorias` · `/modificadores` | `catalogo:editar` | Administración del catálogo |

Errores comunes: `401` sin sesión o token vencido, `403` sin permiso, `409` registro en conflicto (por ejemplo, la mesa ya tiene una cuenta abierta).

## Base de datos y migraciones

`npm run migrate` aplica en orden los archivos de `database/migrations/` y registra cada uno en la tabla `boka_migrations` con su resumen SHA-256. Si un archivo ya aplicado se modifica, el proceso se detiene.

| Migración | Contenido |
|---|---|
| `002_acceso` · `003_usuarios_roles` | Usuarios, roles, permisos y vista `vw_permisos_usuario` |
| `004_clientes` | Clientes |
| `005_catalogo` | Categorías, productos, modificadores, recetas e inventario |
| `006_negocio` | Configuración del negocio (datos del comprobante) |
| `007_caja` | Cajas, turnos, movimientos y vista `vw_resumen_turno` |
| `008_operacion` | Mesas, cuentas, ítems, ventas, pagos, auditoría y vista `vw_mesas_estado` |
| `009_cocina` · `010_historial` | Permisos de operación por rol |
| `011_permisos_cocina_catalogo` | Permisos `cocina:ver`, `cocina:actualizar` y `catalogo:editar` |
| `012_reportes` | Permiso `reportes:ventas` |
| `013_zona_horaria` | Hora de Colombia en la base de datos |

> **Nunca edites una migración ya aplicada.** Para cambiar la base de datos, crea un archivo nuevo con el siguiente número (`014_descripcion.sql`).

## Buenas prácticas aplicadas

- Consultas SQL **parametrizadas** (`$1, $2…`) para evitar inyección SQL.
- Contraseñas cifradas con **bcrypt** y sesiones con **JWT** de 8 horas.
- **Transacciones** (`BEGIN / COMMIT / ROLLBACK`) y bloqueo `SELECT … FOR UPDATE` en cobros, cuentas y caja para evitar cobros duplicados.
- Manejo centralizado de errores con `AppError` y `errorHandler`.
- Configuración fuera del código (`.env`) y migraciones versionadas.
- Tipado estático con TypeScript en todo el proyecto.

## Estado del proyecto

**MVP en fase de pruebas.** Los módulos de construcción están completos y el código compila sin errores.

- [x] Seguridad, mesas, catálogo, pedidos, cocina, cobros, caja y comprobantes
- [x] Historial de ventas con anulación autorizada
- [ ] Filtro de ventas por rango de fechas
- [ ] Pruebas automatizadas de las reglas de cobro y caja
- [ ] Prueba con cuatro usuarios simultáneos y prueba de respaldo y restauración
- [ ] Instalación en Manjar de Reyes, manual de usuario y capacitación del personal

Fuera del alcance del MVP: facturación electrónica DIAN, integración con datáfonos o bancos, inventario avanzado y múltiples sedes.

## Publicación en internet (demostración)

Se usa [Neon](https://neon.com) para PostgreSQL y [Vercel](https://vercel.com) (plan Hobby, solo uso no comercial) para la API y la interfaz. La impresión térmica solo funciona en la instalación local.

1. Crear un proyecto en Neon y copiar la cadena de conexión **directa** (sin `-pooler`).
2. Desde `Backend`, crear las tablas y cambiar la contraseña inicial:

   ```powershell
   $env:DATABASE_URL = "cadena_directa_de_neon"
   npm run migrate
   npm run clave -- admin_demo
   ```

3. En Vercel, importar el repositorio con **Root Directory** `Backend` y las variables `DATABASE_URL` (cadena con `-pooler`), `JWT_SECRET` (texto largo y aleatorio), `JWT_EXPIRES_IN=8h` y `NODE_ENV=production`.
4. Importar de nuevo el repositorio con **Root Directory** `Frontend` y la variable `VITE_API_URL` con la dirección de la API terminada en `/api`.

## Documentación

| Documento | Contenido |
|---|---|
| [Actividad 2 · Formulación del proyecto](documentacion/Actividad2_Formulacion_del_proyecto.pdf) | Problema, alcance, criterios de aceptación, EDT, riesgos, cronograma y presupuesto |
| [Actividad 4 · Diseño del prototipo](documentacion/Actividad4_Diseno_del_prototipo.pdf) | Historias de usuario, Figma, User Flow y prototipo funcional |
| [Documento final del proyecto](documentacion/Documento_Final_BOKA.pdf) | Implementación en TypeScript, manual técnico, pruebas y hallazgos |

Los documentos en PDF se encuentran en la carpeta `documentacion/`.

## Equipo

| Integrante | Rol en el proyecto |
|---|---|
| **Luis Alberto González** | Arquitectura del servidor, base de datos, autenticación, mesas y pedidos |
| **Laura Valentina Godoy Triana** | Interfaz en React, usuarios y roles, catálogo, caja, cocina, repositorio y documentación |

**Docente:** Ing. Ana Mosquera · Corporación Universitaria Iberoamericana · 2026
