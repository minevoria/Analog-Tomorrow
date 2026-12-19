#!/usr/bin/env bash
# Run from this checkout with its local tools, or with the prerequisites in README.md.
set -euo pipefail
cd "$(dirname "$0")"
tools="$PWD/.tools"
backend="$PWD/SourceCode/backend"
frontend="$PWD/SourceCode/frontend"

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
case "$mode" in
    start) port=${SERVER_PORT:-8080} ;;
    test)  port=18081 ;;
    *) echo "Usage: ./dev.sh [start|test]" >&2; exit 2 ;;
esac

# Only stop a Java process started by this invocation.
cleanup() {
    if [[ -n "${api_pid:-}" ]]; then
        kill "$api_pid" 2>/dev/null || true
        wait "$api_pid" 2>/dev/null || true
    fi
}
trap cleanup EXIT
export API_URL="http://127.0.0.1:$port"
cd "$backend"
if [[ "$mode" == test ]] || ! curl -fs "$API_URL/api/products" >/dev/null; then
    if [[ "$mode" == test ]]; then
        ./mvnw -ntp verify
        export SPRING_DATASOURCE_URL="jdbc:postgresql://127.0.0.1:${DB_PORT:-5432}/analog_tomorrow_test"
    else
        ./mvnw -ntp -DskipTests package
    fi
    java -jar target/analog-tomorrow-0.1.0.jar --server.port="$port" &
    api_pid=$!
    for attempt in {1..60}; do
        kill -0 "$api_pid" 2>/dev/null || { echo "API startup failed" >&2; exit 1; }
        if curl -fs "$API_URL/api/products" >/dev/null; then break; fi
        sleep 0.5
    done
    curl -fsS "$API_URL/api/products" >/dev/null
fi

unset DB_PASSWORD SPRING_DATASOURCE_URL
cd "$frontend"
if [[ ! -x node_modules/.bin/vite ]]; then npm ci; fi
if [[ "$mode" == test ]]; then
    npm test
    npm run build
    npm run test:browser
elif curl -fs http://127.0.0.1:5173/api/products >/dev/null; then
    echo "Shop running at http://127.0.0.1:5173/"
    if [[ -n "${api_pid:-}" ]]; then wait "$api_pid"; fi
else
    npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
fi
