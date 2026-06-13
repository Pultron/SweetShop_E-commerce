# SweetShop Pasteleria

Proyecto web de pasteleria con frontend en Angular, backend en Node.js/Express y base de datos PostgreSQL.

## Requisitos

- Node.js instalado.
- npm instalado.
- PostgreSQL instalado y corriendo.
- Una base de datos llamada `sweetshopdb`.

## Estructura del proyecto

```text
Proyecto_Pasteleria/
  SweetShopBackend/    API REST con Express, TypeScript, Knex y PostgreSQL
  SweetShopFrontend/   Aplicacion web con Angular
```

## 1. Crear la base de datos

En PostgreSQL se debe crear una base de datos vacia llamada:

```text
sweetshopdb
```

Si `psql` funciona en la terminal:

```powershell
psql -U postgres -c "CREATE DATABASE sweetshopdb;"
```

Si `psql` no funciona, se puede crear desde pgAdmin:

1. Abrir pgAdmin.
2. Entrar al servidor PostgreSQL.
3. Click derecho en `Databases`.
4. Seleccionar `Create > Database`.
5. Nombre: `sweetshopdb`.
6. Guardar.

## 2. Configurar el backend

Entrar a la carpeta del backend:

```powershell
cd SweetShopBackend
```

Instalar dependencias:

```powershell
npm install
```

Crear el archivo `.env` copiando el archivo `.env.example`.

En Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Editar `.env` con los datos de PostgreSQL de la computadora donde se va a ejecutar. Ejemplo:

```env
DATABASE_URL="postgresql://postgres:1234@localhost:5432/sweetshopdb"
JWT_SECRET="sweetshop_secret_key_change_me"
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=1234
DB_NAME=sweetshopdb
PORT=3000
```

Importante: `DB_PASSWORD` debe coincidir con la contrasena real del usuario `postgres` en esa computadora.

## 3. Crear tablas y datos iniciales

Desde `SweetShopBackend`, ejecutar:

```powershell
npm run migrate
npm run seed
```

`npm run migrate` crea las tablas de la base de datos.

`npm run seed` inserta productos iniciales automaticamente.

No es necesario meter los productos manualmente.

## 4. Ejecutar el backend

Desde `SweetShopBackend`:

```powershell
npm run dev
```

El backend queda disponible en:

```text
http://localhost:3000
```

Para probar que funciona:

```text
http://localhost:3000/api/health
```

Debe responder un mensaje indicando que la API funciona correctamente.

## 5. Ejecutar el frontend

Abrir otra terminal y entrar a la carpeta del frontend:

```powershell
cd SweetShopFrontend
```

Instalar dependencias:

```powershell
npm install
```

Ejecutar Angular:

```powershell
npm start
```

El frontend queda disponible en:

```text
http://localhost:4200
```

## Uso de la aplicacion

- Al abrir la pagina se puede ver el inicio.
- Para entrar al catalogo, favoritos, carrito, checkout o pedidos, primero se debe iniciar sesion o registrarse.
- Si no hay sesion iniciada, la aplicacion manda automaticamente a login/registro.
- Despues de iniciar sesion o registrarse, aparece una alerta de bienvenida.
- El icono de usuario muestra el nombre, correo y la opcion de cerrar sesion.

## Comandos utiles

Backend:

```powershell
cd SweetShopBackend
npm run dev
npm run migrate
npm run seed
npm run build
```

Frontend:

```powershell
cd SweetShopFrontend
npm start
npm run build
```

## Que enviar por correo

Se recomienda enviar el proyecto comprimido sin estas carpetas, porque se regeneran con `npm install` o `npm run build`:

```text
SweetShopBackend/node_modules
SweetShopBackend/dist
SweetShopFrontend/node_modules
SweetShopFrontend/dist
SweetShopFrontend/.angular
```

Archivos y carpetas importantes que si deben incluirse:

```text
README.md
SweetShopBackend/package.json
SweetShopBackend/package-lock.json
SweetShopBackend/.env.example
SweetShopBackend/knexfile.ts
SweetShopBackend/db
SweetShopBackend/src
SweetShopBackend/tsconfig.json
SweetShopFrontend/package.json
SweetShopFrontend/package-lock.json
SweetShopFrontend/angular.json
SweetShopFrontend/proxy.conf.json
SweetShopFrontend/src
SweetShopFrontend/tsconfig.json
SweetShopFrontend/tsconfig.app.json
```

## Notas

- El frontend usa un proxy para conectar `/api` con `http://localhost:3000`.
- Por eso se deben tener corriendo al mismo tiempo el backend y el frontend.
- La base de datos no se envia por correo; se reconstruye con `npm run migrate` y `npm run seed`.
