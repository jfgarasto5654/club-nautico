# Club náutico

Sistema para gestionar socios, embarcaciones, amarres, zonas y empleados de un club náutico.
Hecho con MongoDB, Express, React y Node.js (MERN), en JavaScript.

## Requisitos

- Node.js 26 (LTS)
- MongoDB Community Server, configurado como _replica set_ `rs0`
- Git

### Activar el replica set (una sola vez)

1. Abrí como administrador `C:\Program Files\MongoDB\Server\<versión>\bin\mongod.cfg` y agregá al final:

   ```yaml
   replication:
     replSetName: rs0
   ```

2. Reiniciá el servicio **MongoDB** desde Servicios de Windows.
3. En MongoDB Compass, conectate a `mongodb://localhost:27017/?directConnection=true`, abrí la consola y ejecutá:

   ```js
   rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "127.0.0.1:27017" }] })
   ```

## Puesta en marcha

Hacen falta dos terminales abiertas en la carpeta del proyecto.

**Terminal 1: la API**

```
cd server
npm install
copy .env.example .env
npm run dev
```

**Terminal 2: la web**

```
cd client
npm install
npm run dev
```

Abrí <http://localhost:5173>. Si todo está bien, la página dice que la API y la base están conectadas.

`npm install` y `copy` se hacen solo la primera vez.

## Carpetas

- `server`: la API (Express y Mongoose)
- `client`: la web (React con Vite)
