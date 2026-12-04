# Sistema Backend con Microservicios, OAuth 2.0 y Reportes PDF

**SENA · Node.js · Fichas 3406204 y 3406211**

## 1. Arquitectura general

El sistema está compuesto por **tres microservicios independientes** desplegados desde ramas separadas del mismo repositorio, comunicándose mediante HTTPS y compartiendo únicamente la verificación de tokens JWT (`HS256` con `JWT_SECRET`):

```mermaid
flowchart LR
  Cliente["Cliente (Postman / Navegador / React Native)"]
  Auth["srv-autenticacion\n(Puerto 3001)"]
  Gestion["srv-gestion\n(Puerto 3000)"]
  Reportes["srv-reportes\n(Puerto 3002)"]
  DBAuth[("Supabase PostgreSQL\nEsquema: authentication")]
  DBGestion[("Supabase PostgreSQL\nEsquema: personal_management")]
  EmailJS["EmailJS API"]
  OAuth["Google / Facebook\nOAuth 2.0"]

  Cliente -->|"Login / Registro / OAuth"| Auth
  Cliente -->|"Bearer JWT (CRUD)"| Gestion
  Cliente -->|"Bearer JWT (PDF)"| Reportes
  Reportes -->|"HTTPS + Bearer JWT\nGET /api/usuarios/completo"| Gestion
  Auth --> DBAuth
  Auth --> EmailJS
  Auth --> OAuth
  Gestion --> DBGestion
```

| Microservicio | Rama Git | Puerto local | Esquema BD | Plataforma / URL pública |
|---|---|:-:|---|---|
| Autenticación | `srv-autenticacion` | `3001` | `authentication` | *(pendiente de despliegue)* |
| Gestión de personal | `srv-gestion` | `3000` | `personal_management` | *(pendiente de despliegue)* |
| Reportes PDF | `srv-reportes` | `3002` | *(sin conexión a BD)* | *(pendiente de despliegue)* |

---

## 2. Decisiones técnicas (Fase 0)

| Aspecto | Decisión | Justificación |
|---|---|---|
| Sistema de módulos | CommonJS (`require` / `module.exports`) | Uniformidad estricta en los tres microservicios sin mezclar CJS y ESM |
| Versión de Node.js | `>= 20.12.0` | Incluye `fetch` nativo, `AbortSignal.timeout` y `crypto` moderno |
| Servidor HTTP | `express` + `cors` | Enrutamiento modular por capas (`routes → middleware → controllers → services → models → repositories`) |
| Cliente PostgreSQL | `postgres` (`sql\`...\``) | Consultas parametrizadas nativas contra inyección SQL y soporte de Pooler en Supabase (`ssl: 'require'`, `prepare: false`) |
| Hash de contraseñas | `crypto.scrypt` con sal aleatoria + `timingSafeEqual` | Nativo de Node.js, resistente a ataques por fuerza bruta y de temporización |
| Autenticación | `jsonwebtoken` (`HS256`) | Verificación autónoma en cada microservicio |
| Correo electrónico | `@emailjs/nodejs` | Envío desde backend usando clave pública y privada |
| Generación de PDF | `pdfkit` (`npm install pdfkit`) | Construcción en memoria (`Buffer`) con paginación `"Página X de Y"` |

---

## 3. Formato uniforme de errores

Todos los microservicios devuelven errores exclusivamente en JSON con la estructura:

```json
{
  "error": "Descripción clara del problema",
  "detalles": [
    { "campo": "correo", "mensaje": "El correo electrónico no tiene un formato válido" }
  ]
}
```
