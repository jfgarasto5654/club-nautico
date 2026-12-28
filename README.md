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
npm run configurar
npm run dev
```

**Terminal 2: la web**

```
cd client
npm install
npm run dev
```

Abrí <http://localhost:5173>. Si todo está bien, aparece la pantalla de ingreso. Las cuentas de prueba están más abajo.

`npm run configurar` prepara el archivo `.env` y se hace una sola vez. `npm install` se repite cuando el proyecto suma paquetes.

## Datos de prueba

Desde la carpeta `server`:

```
npm run datos
```

**Borra todo lo que haya en la base local** y la vuelve a cargar con socios, barcos, amarres, zonas y empleados inventados. Si la base no es local, no hace nada.

Cuentas de prueba, todas con la clave `nautico123`:

| Rol | Correo |
|---|---|
| Administrador | `admin@club.test` |
| Socio | `ana@club.test`, `bruno@club.test` |
| Empleado | `elena@club.test`, `fabian@club.test` |

## Pruebas

Desde la carpeta `server`:

```
npm test
```

Usan una base aparte, `club_nautico_test`, que se borra al terminar.

## Carpetas

- `server`: la API (Express y Mongoose)
- `client`: la web (React con Vite)

## Créditos

- Foto de `client/public/foto-club.jpg`: Nilo Velez, [directorio de fotos de WordPress](https://wordpress.org/photos/photo/257678ba4f/), licencia CC0.
- Tipografías Barlow y Barlow Condensed: licencia en `client/src/fuentes/LICENCIA.txt`.
