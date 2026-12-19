# Analog Tomorrow

*The future, as we remember it.*

A retro electronics shop built with React, Material UI, JavaScript, HTML, CSS, Spring Boot and PostgreSQL.

## Run on the original development laptop

From the repository root, run the following command.

```sh
./dev.sh
```

Open the [storefront](http://127.0.0.1:5173/) or the [catalogue API](http://127.0.0.1:8080/api/products). The script uses the project-local JDK 21, Maven Wrapper, Node 24 and PostgreSQL 17. It starts the database if necessary. Press Ctrl+C to stop the web servers launched in that terminal. PostgreSQL keeps running locally on port 55432. To stop it after closing the app, run `.tools/pgsql/bin/pg_ctl -D .tools/pgdata -w stop`.

Keep `.tools/` private and in place. It contains this laptop's database files, credentials, dependencies and tools. Git ignores it. Exclude it from submission archives along with `node_modules`, `dist` and `target`.

## Try the demo

Search for the [PhoneWave](http://127.0.0.1:5173/#product/phonewave) or browse the [computer collection](http://127.0.0.1:5173/#shop?category=Computers). Save an item, adjust the quantity and check out with sample delivery details.

The API serves product details, prices and initial stock from PostgreSQL. The demo cart, saved items, purchases and their stock adjustments remain in browser storage under `analog-tomorrow:demo-v1`. The checkout discards the delivery fields and never takes payment. A fresh private browser session starts with database stock.

## Set up another machine

Use a JDK 21, PostgreSQL 17, Node.js 24 with npm, Bash and curl. Maven is supplied by the wrapper. Start PostgreSQL, then run these commands with a PostgreSQL administrator account. Choose a local password for the shop role.

```sh
createuser --pwprompt analog_shop
createdb --owner=analog_shop analog_tomorrow
createdb --owner=analog_shop analog_tomorrow_test
```

From the repository root, enter the same password when prompted. The default database host is 127.0.0.1 and port is 5432. Set `DB_PORT` if necessary.

```bash
read -rsp 'Shop database password > ' DB_PASSWORD
export DB_PASSWORD
(cd SourceCode/frontend && npm install)
./dev.sh
```

Spring Boot runs the versioned scripts in [db/migration](SourceCode/backend/src/main/resources/db/migration) once per database using Flyway. Hibernate validates the schema on startup. To change an initialized schema, add a new migration file. Leave existing migration files intact.

Alternatively, restore [the catalogue snapshot](SourceCode/database/analog_tomorrow.dump) into an empty shop database **before** starting the app. The snapshot includes the migration history. The following example uses the standard PostgreSQL port.

```sh
pg_restore --exit-on-error --no-owner -h 127.0.0.1 -U analog_shop -d analog_tomorrow SourceCode/database/analog_tomorrow.dump
```

## How the catalogue works

- Vite proxies `/api` requests from the frontend to Spring Boot on port 8080. The React hook [useCatalogue](SourceCode/frontend/src/useCatalogue.js) loads the catalogue and refreshes a product when its page opens.
- `GET /api/products` lists products in display order. `GET /api/products/{id}` returns an individual product, such as [the Macintosh](http://127.0.0.1:8080/api/products/macintosh). Malformed IDs return 400. Unknown IDs return 404.
- The controller passes requests to the service. The repository reads products and their categories through Spring Data JPA. The service returns DTOs with integer prices in US cents and a display year that can include a decade.
- Each product ID matches a WebP file in `SourceCode/frontend/public/images/`. The Archive filter uses a flag so products can also belong to a regular category.

## Verification

Run `./dev.sh test` from the root with Google Chrome installed. It runs Spring integration tests, JavaScript unit tests, a production frontend build and desktop and mobile Playwright scenarios. It uses the local `analog_tomorrow_test` database, a temporary API on port 18081 and a preview on port 4173.

## Catalogue images

The catalogue uses sample prices, descriptions and inventory. Redistribution permissions for supplied images have not been verified.
