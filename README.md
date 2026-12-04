# Sistema Backend con Microservicios, OAuth 2.0 y Reportes PDF

**SENA · Análisis y Desarrollo de Software · Node.js**

Repositorio oficial con arquitectura de **tres microservicios independientes** en Express y PostgreSQL (Supabase), autenticación híbrida (correo verificado con EmailJS + OAuth 2.0 con Google y Facebook + JWT HS256), gestión de personal con borrado lógico y generación de reportes PDF paginados en memoria.

---

## 1. Arquitectura y ramas del sistema

Cada microservicio vive en su propia **rama independiente sin fusiones cruzadas**, mientras que `main` contiene la documentación general, los scripts SQL de parametrización, la colección de Postman y las evidencias:

```mermaid
flowchart LR
  Cliente["Cliente\n(Postman / Navegador / React Native)"]
  Auth["srv-autenticacion\n(Puerto 3001)"]
  Gestion["srv-gestion\n(Puerto 3000)"]
  Reportes["srv-reportes\n(Puerto 3002)"]
  DBAuth[("Supabase PostgreSQL\nEsquema: authentication")]
  DBGestion[("Supabase PostgreSQL\nEsquema: personal_management")]
  EmailJS["EmailJS API\n(Backend)"]
  OAuth["Google / Facebook\nOAuth 2.0"]

  Cliente -->|"Registro / Login / OAuth"| Auth
  Cliente -->|"Bearer JWT (CRUD)"| Gestion
  Cliente -->|"Bearer JWT (PDF)"| Reportes
  Reportes -->|"HTTPS + Bearer JWT\nGET /api/usuarios/completo"| Gestion
  Auth --> DBAuth
  Auth --> EmailJS
  Auth --> OAuth
  Gestion --> DBGestion
```

| Microservicio | Rama Git | Puerto local | Esquema BD (Supabase) | Plataforma | URL pública |
|---|---|:-:|---|---|---|
| Autenticación | `srv-autenticacion` | `3001` | `authentication` | Render | https://srv-autenticacion-tg1n.onrender.com |
| Gestión de personal | `srv-gestion` | `3000` | `personal_management` | Render | https://srv-gestion-paew.onrender.com |
| Reportes PDF | `srv-reportes` | `3002` | *(sin conexión a BD)* | Render | https://srv-reportes-9odc.onrender.com |

### Separación de responsabilidades y datos
- Ninguna tabla reside en el esquema `public`.
- `srv-autenticacion` consulta únicamente el esquema `authentication`.
- `srv-gestion` consulta únicamente el esquema `personal_management`.
- `srv-reportes` **no se conecta a la base de datos**: consume `srv-gestion` por HTTPS reenviando el `Bearer <JWT>` del solicitante.
- Los tres servicios verifican de forma autónoma los tokens JWT firmados con `HS256` usando el mismo `JWT_SECRET`.
- Todos los servicios organizan su código en capas estrictas: `routes → middleware → controllers → services → models (con # privados) → repositories`.

---

## 2. Decisiones técnicas y paquete de generación PDF

| Componente | Paquete / Tecnología | Comando / Detalle |
|---|---|---|
| Runtime | Node.js `>= 20.12.0` (CommonJS) | Incluye `fetch` nativo, `AbortSignal.timeout` y `crypto` |
| Servidor HTTP | `express`, `cors`, `dotenv` | Enrutamiento modular y manejo centralizado de errores |
| Base de datos | `postgres` (Supabase Session Pooler) | Consultas parametrizadas con plantillas etiquetadas `` sql`...` `` (`ssl: 'require'`, `prepare: false`) |
| Contraseñas | `crypto.scrypt` + `timingSafeEqual` | Sal aleatoria de 16 bytes; códigos guardados únicamente como hash `SHA-256` |
| Tokens | `jsonwebtoken` (`HS256`) | Payload `{ sub, correo }` |
| Correos | `@emailjs/nodejs` | Envío desde backend con `publicKey` y `privateKey` |
| **Reportes PDF** | **`pdfkit`** | Instalación en `srv-reportes`: **`npm install pdfkit`** (declarado en `dependencies` de `package.json`) |

---

## 3. Instalación local y ejecución

### Requisitos previos
- Node.js `20.12.0` o superior
- Proyecto en Supabase con los scripts de `parametrization/` ejecutados en el **SQL Editor**:
  1. `parametrization/authentication.sql`
  2. `parametrization/personal_management.sql`

### Pasos por microservicio

```bash
# 1. Clonar cada rama en su propia carpeta (o usar git worktree)
git clone -b srv-autenticacion https://github.com/Noe00001/TrabajoFinal.git srv-autenticacion
git clone -b srv-gestion       https://github.com/Noe00001/TrabajoFinal.git srv-gestion
git clone -b srv-reportes      https://github.com/Noe00001/TrabajoFinal.git srv-reportes

# 2. Instalar dependencias y crear .env a partir de .env.example en cada carpeta
cd srv-autenticacion && npm install && cp .env.example .env && npm start
cd srv-gestion       && npm install && cp .env.example .env && npm start
cd srv-reportes      && npm install && cp .env.example .env && npm start
```

---

## 4. Despliegue en Render

Crear **tres servicios independientes (*Web Service*)** conectados al mismo repositorio de GitHub, asignando cada uno a su rama respectiva:

| Parámetro en Render | `srv-autenticacion` | `srv-gestion` | `srv-reportes` |
|---|---|---|---|
| **Branch** | `srv-autenticacion` | `srv-gestion` | `srv-reportes` |
| **Root Directory** | *(vacío — raíz de la rama)* | *(vacío — raíz de la rama)* | *(vacío — raíz de la rama)* |
| **Build Command** | `npm install` | `npm install` | `npm install` |
| **Start Command** | `npm start` | `npm start` | `npm start` |

Configurar en el panel **Environment** de cada servicio las variables descritas en la siguiente tabla (nunca subir `.env` al repositorio).

---

## 5. Variables de entorno

| Variable | `srv-autenticacion` | `srv-gestion` | `srv-reportes` | Descripción |
|---|:-:|:-:|:-:|---|
| `PORT` | ✔ | ✔ | ✔ | Puerto HTTP (`3001`, `3000`, `3002` en local; inyectado por Render) |
| `NODE_ENV` | ✔ | ✔ | ✔ | `development` o `production` |
| `CORS_ORIGINS` | ✔ | ✔ | ✔ | `*` o lista de orígenes permitidos separados por comas |
| `JWT_SECRET` | ✔ | ✔ | ✔ | **Idéntico en los tres servicios** para firmar y verificar JWT (`HS256`) |
| `JWT_EXPIRES_IN` | ✔ | | | Duración del JWT (por defecto `2h`) |
| `DB_HOST` | ✔ | ✔ | | Host del *Session Pooler* de Supabase (`aws-...pooler.supabase.com`) |
| `DB_PORT` | ✔ | ✔ | | `5432` (Session Pooler en Render / local) |
| `DB_USER` | ✔ | ✔ | | `postgres.<ref_del_proyecto>` |
| `DB_PASSWORD` | ✔ | ✔ | | Contraseña de la base de datos en Supabase |
| `DB_NAME` | ✔ | ✔ | | `postgres` |
| `PUBLIC_BASE_URL` | ✔ | | | URL pública propia de `srv-autenticacion` (para construir `redirect_uri`) |
| `APP_REDIRECT_URL` | ✔ | | | En entrega: `https://<url-auth>/api/auth/oauth/resultado`; en revisión móvil: `miapp://auth` |
| `GOOGLE_CLIENT_ID` | ✔ | | | Client ID OAuth 2.0 de Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | ✔ | | | Client Secret OAuth 2.0 de Google Cloud Console |
| `FACEBOOK_APP_ID` | ✔ | | | App ID de Meta for Developers |
| `FACEBOOK_APP_SECRET` | ✔ | | | App Secret de Meta for Developers |
| `FACEBOOK_GRAPH_VERSION` | ✔ | | | Versión de Graph API (por defecto `v21.0`) |
| `EMAILJS_SERVICE_ID` | ✔ | | | ID del servicio de correo en EmailJS |
| `EMAILJS_TEMPLATE_ID` | ✔ | | | ID de la plantilla en EmailJS |
| `EMAILJS_PUBLIC_KEY` | ✔ | | | Clave pública de EmailJS |
| `EMAILJS_PRIVATE_KEY` | ✔ | | | Clave privada de EmailJS |
| `VERIFY_CODE_TTL_MIN` | ✔ | | | Vigencia en minutos del código de correo (`15`) |
| `OAUTH_CODE_TTL_MIN` | ✔ | | | Vigencia en minutos del código OAuth de un solo uso (`5`) |
| `OAUTH_STATE_TTL_MIN` | ✔ | | | Vigencia en minutos del parámetro `state` (`10`) |
| `GESTION_URL` | | | ✔ | URL base HTTPS del microservicio `srv-gestion` |
| `GESTION_TIMEOUT_MS` | | | ✔ | Tiempo máximo de espera hacia gestión (`65000` ms considerando despertar en Render) |
| `GESTION_RETRIES` | | | ✔ | Cantidad de reintentos ante fallos transitorios (`1`) |

---

## 6. Configuración de proveedores externos

### 6.1 EmailJS
1. En **Email Services**, vincular un proveedor de correo (p. ej. Gmail).
2. En **Email Templates**, crear una plantilla configurando:
   - **To Email**: `{{to_email}}`
   - **Variables del cuerpo**: `{{nombre}}` y `{{codigo}}`
3. En **Account → Security**, activar **"Allow EmailJS API for non-browser applications"** y copiar `Public Key` y `Private Key`.

### 6.2 Google OAuth 2.0 (Google Cloud Console)
1. Configurar **OAuth consent screen** en modo Externo (agregar los correos de prueba).
2. Crear credencial **OAuth client ID** de tipo **Web application**.
3. Registrar en **Authorized redirect URIs**:
   - Producción: `https://srv-autenticacion-tg1n.onrender.com/api/auth/google/callback`
   - Local: `http://localhost:3001/api/auth/google/callback`

### 6.3 Facebook OAuth 2.0 (Meta for Developers)
1. Crear aplicación con caso de uso **Authenticate and request data from users with Facebook Login**.
2. En **Facebook Login → Settings → Valid OAuth Redirect URIs**, registrar:
   - Producción: `https://srv-autenticacion-tg1n.onrender.com/api/auth/facebook/callback`
3. En **App Roles → Roles**, agregar las cuentas de prueba que se utilizarán durante la revisión.

---

## 7. Contratos de Endpoints

Formato uniforme de error en los tres servicios:
```json
{
  "error": "Mensaje descriptivo del problema",
  "detalles": [{ "campo": "nombre_campo", "mensaje": "Detalle específico" }]
}
```

### 7.1 `srv-autenticacion`

| Método | Ruta | Auth | Descripción | Códigos principales |
|---|---|:---:|---|---|
| `GET` | `/` | No | Estado del servicio | `200` |
| `POST` | `/api/auth/registro` | No | Crea cuenta (`verificada=false`), guarda hash de código y envía correo con EmailJS | `201`, `400`, `409` |
| `POST` | `/api/auth/verificar` | No | Valida código de 6 dígitos (máx. 5 intentos, un solo uso, vigencia 15 min) | `200`, `400` |
| `POST` | `/api/auth/reenviar-verificacion` | No | Anula códigos previos y envía uno nuevo (respuesta uniforme contra enumeración) | `200`, `400`, `503` |
| `POST` | `/api/auth/login` | No | Valida credenciales con `scrypt` y firma JWT (`HS256`) | `200`, `400`, `401`, `403` |
| `GET` | `/api/auth/perfil` | JWT | Retorna datos públicos de la cuenta autenticada (`id`, `correo`, `nombre`, `verificada`) | `200`, `401`, `404` |
| `GET` | `/api/auth/google` | No | Genera `state` en BD y redirige al consentimiento de Google | `302`, `503` |
| `GET` | `/api/auth/google/callback` | No | Valida `state`, intercambia `code`, crea/vincula cuenta y redirige con código único | `302`, `400`, `401`, `502` |
| `GET` | `/api/auth/facebook` | No | Genera `state` en BD y redirige al consentimiento de Facebook | `302`, `503` |
| `GET` | `/api/auth/facebook/callback` | No | Valida `state`, verifica presencia de correo, crea/vincula cuenta y redirige con código único | `302`, `400`, `401`, `502` |
| `GET` | `/api/auth/oauth/resultado` | No | Página/JSON de prueba que muestra el código temporal recibido | `200`, `400` |
| `POST` | `/api/auth/oauth/token` | No | Canjea atómicamente el código temporal (máx. 5 min, un solo uso) por un JWT | `200`, `400`, `401` |

### 7.2 `srv-gestion` (todas las rutas `/api/*` requieren `Bearer <JWT>`)

| Método | Ruta | Descripción | Códigos principales |
|---|---|---|---|
| `GET` | `/` | Estado del servicio | `200` |
| `GET` | `/api/usuarios` | Lista personas activas (`estado = 1`) con edad calculada en servidor | `200`, `401` |
| `GET` | `/api/usuarios/completo` | Lista personas activas con sus teléfonos y perfiles sociales integrados | `200`, `401` |
| `GET` | `/api/usuarios/:id` | Detalle de persona activa con sus teléfonos y perfiles sociales | `200`, `400`, `401`, `404` |
| `POST` | `/api/usuarios` | Crea una persona activa (valida fecha real y no futura) | `201`, `400`, `401` |
| `PUT` | `/api/usuarios/:id` | Actualiza datos de una persona activa | `200`, `400`, `401`, `404` |
| `DELETE` | `/api/usuarios/:id` | Borrado lógico (`estado = 0`) | `200`, `400`, `401`, `404` |
| `GET` | `/api/telefonos` | Lista teléfonos de personas activas (soporta `?usuario_id=`) | `200`, `401` |
| `GET` | `/api/telefonos/usuario/:usuarioId` | Lista los teléfonos de una persona activa | `200`, `400`, `401`, `404` |
| `GET` | `/api/telefonos/:id` | Obtiene un teléfono por su ID | `200`, `400`, `401`, `404` |
| `POST` | `/api/telefonos` | Registra un teléfono (`Celular`, `Fijo`, `Trabajo`, `Otro`) | `201`, `400`, `401` |
| `PUT` | `/api/telefonos/:id` | Actualiza un teléfono existente | `200`, `400`, `401`, `404` |
| `DELETE` | `/api/telefonos/:id` | Elimina un teléfono | `200`, `400`, `401`, `404` |
| `GET` | `/api/redes-sociales` | Lista el catálogo de redes sociales | `200`, `401` |
| `GET` | `/api/redes-sociales/:id` | Obtiene una red social por ID | `200`, `400`, `401`, `404` |
| `POST` | `/api/redes-sociales` | Crea una red social | `201`, `400`, `401`, `409` |
| `PUT` | `/api/redes-sociales/:id` | Actualiza el nombre de una red social | `200`, `400`, `401`, `404`, `409` |
| `DELETE` | `/api/redes-sociales/:id` | Elimina una red social (`409` si tiene perfiles asociados) | `200`, `400`, `401`, `404`, `409` |
| `GET` | `/api/perfiles-sociales` | Lista todos los perfiles sociales con nombre de red | `200`, `401` |
| `GET` | `/api/perfiles-sociales/usuario/:usuarioId` | Lista los perfiles sociales de una persona activa | `200`, `400`, `401`, `404` |
| `GET` | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Obtiene un perfil específico | `200`, `400`, `401`, `404` |
| `POST` | `/api/perfiles-sociales` | Asocia un perfil social a una persona (`409` si ya tiene perfil en esa red) | `201`, `400`, `401`, `409` |
| `PUT` | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Actualiza la URL del perfil social | `200`, `400`, `401`, `404` |
| `DELETE` | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Elimina un perfil social | `200`, `400`, `401`, `404` |

### 7.3 `srv-reportes`

| Método | Ruta | Auth | Descripción | Códigos principales |
|---|---|:---:|---|---|
| `GET` | `/` | No | Estado del servicio | `200` |
| `GET` | `/api/reportes/personas` | JWT | Consulta `srv-gestion` por HTTPS, construye el PDF completo en memoria con `pdfkit` (`Página X de Y`, leyenda `Sin registros`) y lo descarga como adjunto | `200`, `401`, `502`, `503` |

---

## 8. Patrones de diseño implementados

| Patrón | Categoría | Microservicio y archivo | Problema que resuelve y justificación |
|---|---|---|---|
| **Strategy** | Comportamiento | `srv-autenticacion`: `src/strategies/CorreoAuthStrategy.js`, `GoogleAuthStrategy.js`, `FacebookAuthStrategy.js` | Encapsula tres algoritmos distintos de autenticación (credenciales locales con `scrypt`, OAuth de Google y OAuth de Facebook) detrás de contratos limpios sin condicionales extensos en los servicios. |
| **Factory Method** | Creacional | `srv-autenticacion`: `src/strategies/AuthStrategyFactory.js` | Centraliza la creación de la estrategia concreta según el proveedor solicitado (`correo`, `google`, `facebook`), facilitando agregar futuros proveedores OAuth sin alterar `OAuthService`. |
| **Adapter** | Estructural | `srv-autenticacion`: `src/adapters/GoogleProfileAdapter.js`, `FacebookProfileAdapter.js` | Traduce las estructuras incompatibles de Google OpenID (`sub`, `email`, `given_name`) y Facebook Graph (`id`, `email`, `name`) a un único objeto uniforme `{ proveedor, proveedorId, correo, nombre }`. |
| **Observer** | Comportamiento | `srv-autenticacion`: `src/events/AuthEventBus.js`, `src/events/index.js` | Desacopla la generación de códigos de verificación en `AuthService` respecto al envío del correo mediante EmailJS, permitiendo suscribir notificadores sin acoplar la lógica de registro al transporte de correo. |
| **Singleton** | Creacional | `srv-autenticacion` y `srv-gestion`: `src/config/db.js` (`DatabaseConnection`) | Garantiza una única instancia compartida del pool de conexiones a PostgreSQL (Supabase Pooler, `max: 5`) por proceso, evitando agotar el límite de conexiones del plan gratuito. |
| **Repository** | Arquitectónico | `srv-autenticacion` (`src/repositories/*.js`) y `srv-gestion` (`src/repositories/*.js`) | Aísla el 100 % de las sentencias SQL parametrizadas fuera de los controladores y servicios de negocio, devolviendo instancias encapsuladas del dominio. |
| **Chain of Responsibility** | Comportamiento | `srv-gestion`: `src/middleware/validation/ValidationChain.js`, `resourceValidators.js` | Construye cadenas propias de eslabones de validación (`ParametroEnteroHandler → CuerpoObjetoHandler → ReglaPersonalizadaHandler`) que acumulan todos los errores por campo antes de invocar al controlador. |
| **Facade** | Estructural | `srv-reportes`: `src/facade/ReporteFacade.js` | Ofrece al servicio una única operación (`generarReportePersonas`) que coordina internamente la consulta HTTP a gestión, la transformación a modelos `PersonaReporte` y la generación del `Buffer` PDF con `pdfkit`. |
| **Decorator** | Estructural | `srv-reportes`: `src/clients/ConReintentosDecorator.js` | Envuelve transparentemente a `GestionClient` añadiendo reintentos automáticos con espera progresiva frente a errores `502`/`503` (como el arranque en frío de instancias gratuitas en Render) sin modificar el cliente HTTP base. |

---

## 9. Colección de Postman

En la carpeta `postman/` de la rama `main` se incluyen:
- `TrabajoFinal.postman_collection.json`: carpetas **Autenticación**, **Personas**, **Teléfonos**, **Redes**, **Perfiles** y **Reportes**, incluyendo peticiones exitosas, guardado automático de `{{token}}` al iniciar sesión y pruebas de errores (`400`, `401`, `404`, `409`).
- `TrabajoFinal.postman_environment.json`: variables `{{url_auth}}`, `{{url_gestion}}`, `{{url_reportes}}` y `{{token}}`.
