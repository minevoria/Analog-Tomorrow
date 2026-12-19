#!/usr/bin/env bash
# Run from this checkout with its local tools, or with the prerequisites in README.md.
set -euo pipefail
cd "$(dirname "$0")"
tools="$PWD/.tools"
backend="$PWD/SourceCode/backend"
frontend="$PWD/SourceCode/frontend"
mkdir -p "$tools"
if [[ -d "$tools/pgsql/lib" ]]; then
    export LD_LIBRARY_PATH="$tools/pgsql/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

if [[ -x "$tools/jdk/bin/javac" ]]; then
    export JAVA_HOME="$tools/jdk"
    export MAVEN_USER_HOME="$tools/m2"
    export MAVEN_OPTS="-Dmaven.repo.local=$MAVEN_USER_HOME/repository"
    export PATH="$JAVA_HOME/bin:$PATH"
fi
export PATH="$tools/node/bin:$tools/pgsql/bin:$PATH"

if [[ -f "$tools/database.env" ]]; then
    source "$tools/database.env"
    if ! pg_ctl -D "$tools/pgdata" status >/dev/null; then
        pg_ctl -D "$tools/pgdata" -l "$tools/postgres.log" -w start
    fi
fi
: "${DB_PASSWORD:?Set DB_PASSWORD for the local PostgreSQL user. See README.md.}"
export DB_PASSWORD DB_PORT DB_USER
mode=${1:-start}
web_port=${FRONTEND_PORT:-5173}
web_url="http://127.0.0.1:$web_port"
unset api_pid auth_pid browser_schema app_jar
case "$mode" in
    start|demo) port=${SERVER_PORT:-8080} ;;
    test)  port=18081 ;;
    *) echo "Usage: ./dev.sh [start|demo|test]" >&2; exit 2 ;;
esac

test_sql() {
    PGPASSWORD="$test_password" psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p "${DB_PORT:-5432}" \
        -U "${DB_USER:-analog_shop}" -d analog_tomorrow_test -c "$1"
}

# Only stop services and remove test data created by this invocation.
cleanup() {
    if [[ -n "${api_pid:-}" ]]; then
        kill "$api_pid" 2>/dev/null || true
        wait "$api_pid" 2>/dev/null || true
    fi
    if [[ -n "${auth_pid:-}" ]]; then
        kill -TERM "$auth_pid" 2>/dev/null || true
        wait "$auth_pid" 2>/dev/null || true
    fi
    if [[ -n "${browser_schema:-}" ]]; then
        test_sql "DROP SCHEMA $browser_schema CASCADE"
    fi
    if [[ -n "${app_jar:-}" ]]; then unlink "$app_jar"; fi
}
trap cleanup EXIT
# Without the proxy, Vite can return index.html with HTTP 200 for an API URL.
catalogue_ready() {
    local content_type
    content_type=$(curl -fs --max-time 4 -o /dev/null -w '%{content_type}' "$1/api/products") || return 1
    [[ "${content_type%%;*}" == application/json ]]
}

export API_URL="http://127.0.0.1:$port"
cd "$backend"
if [[ "$mode" == demo || "$mode" == test ]] && catalogue_ready "$API_URL"; then
    echo "An API is already running on port $port. Stop it before starting $mode mode." >&2
    exit 1
fi
if [[ "$mode" == test ]] || ! catalogue_ready "$API_URL"; then
    if [[ "$mode" == test ]]; then
        unset FIREBASE_API_KEY FIREBASE_ADMIN_UID SPRING_DATASOURCE_URL
        ./mvnw -ntp verify
        test_password=$DB_PASSWORD
        schema="browser_${BASHPID}_$RANDOM"
        test_sql "CREATE SCHEMA $schema"
        browser_schema=$schema
        export SPRING_DATASOURCE_URL="jdbc:postgresql://127.0.0.1:${DB_PORT:-5432}/analog_tomorrow_test?currentSchema=$schema"
    else
        ./mvnw -ntp -DskipTests package
    fi
    source "$backend/start-auth.sh"
    # A second Maven build can replace target/*.jar while the live demo is running.
    app_jar=$(mktemp "$tools/shop-XXXXXXXX.jar")
    cp target/analog-tomorrow-0.1.0.jar "$app_jar"
    java -jar "$app_jar" --server.port="$port" &
    api_pid=$!
    for attempt in {1..60}; do
        kill -0 "$api_pid" 2>/dev/null || { echo "API startup failed" >&2; exit 1; }
        if catalogue_ready "$API_URL"; then break; fi
        sleep 0.5
    done
    catalogue_ready "$API_URL" || { echo "No catalogue JSON at $API_URL/api/products" >&2; exit 1; }
fi

unset DB_PASSWORD SPRING_DATASOURCE_URL FIREBASE_API_KEY FIREBASE_ADMIN_UID AUTH_EMULATOR_PORT
cd "$frontend"
if [[ ! -x node_modules/.bin/vite ]]; then npm ci; fi
if [[ "$mode" == test ]]; then
    npm test
    npm run build
    npm run test:browser
elif catalogue_ready "$web_url"; then
    echo "Shop running at $web_url/"
    if [[ -n "${api_pid:-}" ]]; then wait "$api_pid"; fi
elif curl -s --max-time 4 "$web_url/" >/dev/null; then
    echo "Port $web_port is occupied but the catalogue proxy is unavailable. Stop the old server and rerun ./dev.sh." >&2
    exit 1
else
    npm run dev -- --host 127.0.0.1 --port "$web_port" --strictPort
fi
