# Analog Tomorrow

*The future, as we remember it.*

A retro electronics shop built with React, Material UI, JavaScript, HTML, CSS, Spring Boot, PostgreSQL and Firebase Authentication.

## Run on the original development laptop

From the repository root, run the following command.

```sh
./dev.sh
```

Open the [storefront](http://127.0.0.1:5173/) or the [catalogue API](http://127.0.0.1:8080/api/products). The script uses the project-local JDK 21, Maven Wrapper, Node 24 and PostgreSQL 17. It starts the database if necessary. Press Ctrl+C to stop the web servers launched in that terminal. PostgreSQL keeps running locally on port 55432. To stop it after closing the app, run `.tools/pgsql/bin/pg_ctl -D .tools/pgdata -w stop`.

Keep `.tools/` private and in place. It contains this laptop's database files, credentials, dependencies and tools. Git ignores it. Exclude it from submission archives along with `node_modules`, `dist` and `target`.

## Try the demo

Search for the [PhoneWave](http://127.0.0.1:5173/#product/phonewave) or browse the [computer collection](http://127.0.0.1:5173/#shop?category=Computers). Save an item, adjust the quantity and check out with sample delivery details.

Browse as a guest. At checkout, sign in or choose **Create account**. Use a separate shop password with at least eight characters. The cart and favourites stay in this browser, separated by account. The server saves orders, sample delivery details and stock changes in PostgreSQL. No payment or shipment occurs. View [your orders](http://127.0.0.1:5173/#orders) from the account icon or the mobile menu.

## Manage the shop and answer a question

Sign in to the administrator account and open [Manage shop](http://127.0.0.1:5173/#admin). The link is also in the account overview and mobile menu.

| Tab | What to try |
| --- | --- |
| Add product | Fill out the listing, preview the price and optional photo, then select **Add to catalogue**. Use a unique name and an existing category. The Archive checkbox adds a second way to find the item. |
| Stock | Search by name or category. Enter the new total quantity for one product and save. Zero marks a product sold out. If another purchase changed stock in the meantime, review the updated count and try again. |
| Messages | Read waiting questions, send a reply and open **Answered** to see it again. Each question accepts one reply. |

For a two-person demo, use a separate browser profile or private window for the customer. Ordinary tabs share the same session. Open a product and choose **Ask a question**. In the administrator window, refresh Messages, then reply. The customer can refresh **Your questions** on the product or [account page](http://127.0.0.1:5173/#orders). Conversations are private to the sender and shop staff.

## Choose an authentication mode

### Hosted Firebase

1. In [Firebase Console](https://console.firebase.google.com/), enable [Email/Password](https://firebase.google.com/docs/auth/web/password-auth) under Authentication → Sign-in method. [Register a Web app](https://firebase.google.com/docs/web/setup) under Project settings → General → Your apps. Hosting is optional.
2. Create `.tools/firebase.env` in the repository root. Set `FIREBASE_API_KEY` to the Web app's `apiKey`. Use plain values without quotes or trailing commas. The Spring service calls the [Firebase Auth REST API](https://firebase.google.com/docs/reference/rest/auth). This setup needs no service-account file or Firestore database.

   ```dotenv
   FIREBASE_API_KEY=
   FIREBASE_ADMIN_UID=
   ```

3. Start the app with `./dev.sh`. Create a shop account. For admin access, find that account in Firebase Console → Authentication → Users. Copy its **User UID** into `FIREBASE_ADMIN_UID` and restart the server. Sign in again. The account page will show **Administrator** and the shop overview. A blank UID gives all hosted users the customer role.

The server reads settings at startup. Stop the previous process before changing modes or credentials. Spring sessions expire after 30 minutes of inactivity and end on server restart. This project runs on loopback for a classroom demo. Keep all credentials out of Git and use sample data.

### Local demo

Use `./dev.sh demo` to run the [Firebase Authentication emulator](https://firebase.google.com/docs/emulator-suite/connect_auth) on port 9099. A blank API key also selects this mode. The launcher downloads the Firebase CLI on first use. Start the demo once with internet access before rehearsing offline.

Use sample credentials only. The local administrator is `admin@analog.test` with a generated password in `.tools/admin-password`. The emulator saves its accounts in `.tools/auth-data` during a normal shutdown. Hosted and local sign-ins have separate identities and histories. Both modes use the same shop inventory on this machine. Automated tests use separate inventory.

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

Alternatively, restore [the database snapshot](SourceCode/database/analog_tomorrow.dump) into an empty shop database **before** starting the app. It contains migration history, 28 products and empty account and order tables. The following example uses the standard PostgreSQL port.

```sh
pg_restore --exit-on-error --no-owner -h 127.0.0.1 -U analog_shop -d analog_tomorrow SourceCode/database/analog_tomorrow.dump
```

## How the catalogue works

- Vite proxies `/api` requests from the frontend to Spring Boot on port 8080. The React hook [useCatalogue](SourceCode/frontend/src/useCatalogue.js) loads the catalogue and refreshes a product when its page opens.
- `GET /api/products` lists products in display order. `GET /api/products/{id}` returns an individual product, such as [the Macintosh](http://127.0.0.1:8080/api/products/macintosh). Malformed IDs return 400. Unknown IDs return 404.
- The controller passes requests to the service. The repository reads products and their categories through Spring Data JPA. The service returns DTOs with integer prices in US cents and a display year that can include a decade.
- The original products use WebP files in `SourceCode/frontend/public/images/`. New listings accept optional JPEG or PNG uploads up to 5 MB, 16 megapixels and 6000 pixels per side. The server stores a resized JPEG in PostgreSQL and returns an image URL. Listings without photos show the local standby illustration.

## Verification

Run `./dev.sh test` from the root with Google Chrome and the PostgreSQL client tools installed. It runs Spring integration tests, JavaScript unit tests, a production frontend build and desktop and mobile Playwright scenarios. It uses the local `analog_tomorrow_test` database, a temporary API on port 18081, an isolated Firebase emulator on port 9198 and a preview on port 4173. Each browser run uses a disposable database schema. The tests ignore hosted Firebase settings.

## Catalogue images

The catalogue uses sample prices, descriptions and inventory. Redistribution permissions for supplied images have not been verified.
