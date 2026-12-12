#!/usr/bin/env bash
set -euo pipefail

FUNCTIONS_BASE_URL="${SUPABASE_FUNCTIONS_URL:-http://127.0.0.1:54321/functions/v1}"

check_cors_preflight() {
  local fn_name="$1"
  local url="${FUNCTIONS_BASE_URL}/${fn_name}"
  echo "Checking OPTIONS preflight for ${url}..."

  local response
  response="$(curl -sS -i -X OPTIONS "${url}" \
    -H "Origin: http://localhost:3000" \
    -H "Access-Control-Request-Method: POST" \
    -H "Access-Control-Request-Headers: authorization, x-client-info, apikey, content-type")"

  local status_code
  status_code="$(printf '%s\n' "${response}" | awk 'NR==1 {print $2}')"

  if [[ "${status_code}" != "200" && "${status_code}" != "204" ]]; then
    echo "ERROR: ${fn_name} OPTIONS returned HTTP ${status_code} (expected 200 or 204)"
    exit 1
  fi

  if ! printf '%s\n' "${response}" | grep -iq "^access-control-allow-origin:"; then
    echo "ERROR: ${fn_name} OPTIONS response missing Access-Control-Allow-Origin header"
    exit 1
  fi

  echo "PASS: ${fn_name} OPTIONS returned HTTP ${status_code} with Access-Control-Allow-Origin"
}

check_cors_preflight "search-projects"
check_cors_preflight "submit-project"

echo "Checking .env.example for client-only variables..."
if [[ ! -f ".env.example" ]]; then
  echo "ERROR: .env.example not found"
  exit 1
fi

env_keys="$(grep -E '^[A-Za-z_][A-Za-z0-9_]*=' .env.example | cut -d '=' -f 1 | sort)"
expected_keys="$(printf "VITE_SUPABASE_ANON_KEY\nVITE_SUPABASE_URL")"

if [[ "${env_keys}" != "${expected_keys}" ]]; then
  echo "ERROR: .env.example must contain ONLY VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY"
  echo "Found:"
  echo "${env_keys}"
  exit 1
fi
echo "PASS: .env.example contains only VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY"

echo "Checking src/ for leaked backend secrets..."
if [[ -d "src" ]]; then
  if grep -rnE "GEMINI_API_KEY|GROQ_API_KEY|GITHUB_PAT|SUPABASE_SERVICE_ROLE_KEY" src/; then
    echo "ERROR: Found backend secret references in src/"
    exit 1
  fi
fi
echo "PASS: Zero backend secret references found in src/"
