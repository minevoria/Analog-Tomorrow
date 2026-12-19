# Sourced by dev.sh. Tests never use the hosted project or the shop's emulator data.
unset AUTH_EMULATOR_PORT
if [[ "$mode" == test || "$mode" == demo ]]; then
    unset FIREBASE_API_KEY FIREBASE_ADMIN_UID
elif [[ -f "$tools/firebase.env" ]]; then
    FIREBASE_API_KEY=$(sed -n 's/^FIREBASE_API_KEY=//p' "$tools/firebase.env")
    FIREBASE_ADMIN_UID=$(sed -n 's/^FIREBASE_ADMIN_UID=//p' "$tools/firebase.env")
fi
export FIREBASE_ADMIN_UID
if [[ -n "${FIREBASE_API_KEY:-}" ]]; then
    export FIREBASE_API_KEY
    echo "Using hosted Firebase Authentication"
    return
fi

cli="$tools/firebase/node_modules/.bin/firebase"
if [[ ! -x "$cli" ]]; then
    npm install --no-audit --no-fund --no-save --prefix "$tools/firebase" firebase-tools@16.0.1
fi

if [[ "$mode" == test ]]; then
    export AUTH_EMULATOR_PORT=9198
    auth_options=(--config firebase-test.json --project demo-analog-tests)
    password_file="$tools/test-admin-password"
else
    export AUTH_EMULATOR_PORT=9099
    auth_options=(--config firebase.json --project demo-analog-tomorrow --export-on-exit="$tools/auth-data")
    if [[ -f "$tools/auth-data/firebase-export-metadata.json" ]]; then
        auth_options+=(--import="$tools/auth-data")
    fi
    password_file="$tools/admin-password"
fi

auth_url="http://127.0.0.1:$AUTH_EMULATOR_PORT/"
if curl -s --max-time 2 "$auth_url" >/dev/null; then
    echo "Auth emulator port $AUTH_EMULATOR_PORT is occupied. Stop the other instance first." >&2
    exit 1
fi
auth_log="$tools/auth-$mode.log"
CI=1 FIREBASE_CLI_DISABLE_UPDATE_CHECK=true "$cli" emulators:start --only auth "${auth_options[@]}" >"$auth_log" 2>&1 &
auth_pid=$!
for attempt in {1..60}; do
    kill -0 "$auth_pid" 2>/dev/null || { echo "Firebase startup failed. Check $auth_log." >&2; exit 1; }
    if curl -fs --max-time 2 "$auth_url" >/dev/null; then break; fi
    sleep 0.5
done
FIREBASE_ADMIN_UID=$(node local-admin.mjs "$password_file")
echo "Using local Firebase Auth emulator on port $AUTH_EMULATOR_PORT. Use sample accounts only."
