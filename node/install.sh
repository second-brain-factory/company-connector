#!/bin/sh
# Puts Company Brain on a Linux server (Ubuntu or Debian) under your own web address, behind HTTPS:
#
#   curl -fsSL https://raw.githubusercontent.com/second-brain-factory/company-connector/main/node/install.sh | sudo sh -s -- brain.yourcompany.com
#
# Safe to run again: it keeps your data and settings, and takes the newest version. It ends with one line, READY with the
# address to open, or NOT READY with what to do. A cloud's "Run command" shows only the end of what a script prints, so
# everything else goes to the log.
ADDRESS=${1:-$ADDRESS}

DIR=${COMPANY_BRAIN_DIR:-/opt/company-brain}
LOG=${COMPANY_BRAIN_LOG:-/var/log/company-brain-install.log}
SOURCE=https://github.com/second-brain-factory/company-connector/archive/refs/heads/main.tar.gz

say() { echo "$*" >&3; echo "== $*"; }
stop() { say ""; say "NOT READY: $*"; exit 1; }
failed() {
  say ""
  say "NOT READY: $1 did not work. Nothing was lost. Run this again. If it stops here twice, send us these lines:"
  tail -n 12 "$LOG" | cut -c1-300 >&3
  exit 1
}
try() { # try <times> <seconds between> <command...>
  times=$1; pause=$2; shift 2
  while ! "$@"; do
    times=$((times - 1))
    [ "$times" -gt 0 ] || return 1
    sleep "$pause"
  done
}
packages() {
  apt-get update && apt-get install -y -o DPkg::Lock::Timeout=300 docker.io curl ca-certificates openssl
}
image() { # an official image: from Docker's own store, or from its public copy when that one is busy
  docker pull "$1" && return 0
  docker pull "public.ecr.aws/docker/library/$1" && docker tag "public.ecr.aws/docker/library/$1" "$1" && return 0
  docker image inspect "$1" >/dev/null
}
points_to() { # points_to <A or AAAA>: the IP addresses the web address points to, as the rest of the internet sees them
  if answer=$(curl -fsS -m 15 "https://dns.google/resolve?name=$ADDRESS&type=$1"); then
    echo "$answer" | grep -o '"data": *"[0-9a-fA-F.:]*"' | sed 's/.*"\([^"]*\)"$/\1/' | grep '[.:]'
  else # a network that lets the server ask only its own DNS
    [ "$1" = A ] && getent ahostsv4 "$ADDRESS" | cut -d ' ' -f 1 | sort -u
  fi | tr '\n' ' ' | sed 's/ *$//'
}
opens() { # from this server itself, and as everyone else reaches it, which is the way behind a load balancer
  curl -fsS -m 8 --resolve "$ADDRESS:443:127.0.0.1" "https://$ADDRESS/health" || curl -fsS -m 8 "https://$ADDRESS/health" | grep '"ok": *true'
}
own_ip() {
  for from in https://api.ipify.org https://checkip.amazonaws.com; do
    curl -4 -fsS -m 15 "$from" && return 0
  done
  return 1
}

main() {
  # As people paste it: with https:// before it, a path after it, or capitals in it.
  ADDRESS=$(printf %s "$ADDRESS" | tr 'A-Z' 'a-z' | sed 's#^https\{0,1\}://##; s#/.*$##; s#[[:space:]]##g')
  case "$ADDRESS" in
    '' | *yourcompany* | *[!a-z0-9.-]* | .* | -* | *..* | *.) echo "NOT READY: put your own web address at the end of the line, such as brain.yourcompany.com, and run it again."; exit 1 ;;
    *.*[a-z]*) ;;
    *) echo "NOT READY: $ADDRESS is not a web address. Use a name under your company's domain, such as brain.yourcompany.com."; exit 1 ;;
  esac
  [ "$(id -u)" = 0 ] || { echo "NOT READY: this needs an administrator's rights. Put sudo before sh, or use your cloud's Run command."; exit 1; }
  command -v apt-get >/dev/null || { echo "NOT READY: this works on Ubuntu and Debian. On another system, follow the steps by hand in the guide."; exit 1; }
  exec 3>&1 >>"$LOG" 2>&1
  echo "== $(date -u) start"
  export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
  umask 077

  say "1 of 4  Preparing the server"
  try 8 15 packages || failed "Installing Docker"
  systemctl enable --now docker || true
  try 12 5 docker info || failed "Starting Docker"

  say "2 of 4  Getting the newest Company Brain"
  mkdir -p "$DIR" || failed "Making the folder"
  work=$(mktemp -d) || failed "Making a folder for the download"
  try 4 10 curl -fsSL -m 300 -o "$work/source.tar.gz" "$SOURCE" || failed "The download"
  tar -xzf "$work/source.tar.gz" -C "$work" || failed "Opening the download"
  node=$(echo "$work"/company-connector-*/node)
  version=$(sed -n 's/.*"version" *: *"\([0-9][0-9.]*\)".*/\1/p' "$node/version.json")
  [ -n "$version" ] || failed "Reading the version"
  chmod -R a+rX "$node"
  try 3 15 image node:22-alpine || failed "Getting what Company Brain runs on"
  try 3 15 docker build -t "second-brain-connector:$version" "$node" || failed "Building Company Brain"
  rm -rf "$work"

  # The secret is made once and never changed: every sign-in and saved key depends on it.
  if ! grep -q '^CONNECTOR_SECRET=.' "$DIR/connector.env" 2>/dev/null; then
    secret=$(openssl rand -hex 32) || failed "Making the secret"
    printf 'CONNECTOR_SECRET=%s\n' "$secret" > "$DIR/connector.env" || failed "Saving the settings"
  fi
  # Whatever else IT set in this file stays.
  { grep -v '^CONNECTOR_BASE=' "$DIR/connector.env"; echo "CONNECTOR_BASE=https://$ADDRESS"; } > "$DIR/connector.env.new" &&
    mv "$DIR/connector.env.new" "$DIR/connector.env" || failed "Saving the settings"

  say "3 of 4  Starting Company Brain $version"
  docker stop second-brain-connector && docker rm second-brain-connector
  docker rm -f second-brain-connector
  docker run -d --name second-brain-connector --restart unless-stopped -p 127.0.0.1:8080:8080 \
    -v second-brain-data:/data --env-file "$DIR/connector.env" \
    --log-opt max-size=10m --log-opt max-file=3 "second-brain-connector:$version" || failed "Starting Company Brain"
  if ! try 30 2 curl -fsS -m 5 http://127.0.0.1:8080/health; then
    docker logs --tail 10 second-brain-connector
    failed "Starting Company Brain"
  fi

  say "4 of 4  Opening https://$ADDRESS"
  mine=$(own_ip | tr -d ' \r\n')
  seen=
  for turn in 1 2 3 4 5 6; do
    seen=$(points_to A)
    [ -n "$seen" ] && { [ -z "$mine" ] || [ "$seen" = "$mine" ]; } && break
    [ "$turn" = 6 ] || sleep 15
  done
  value=$mine
  [ -n "$value" ] || value="your cloud shows as this server's public IP address"
  [ -n "$seen" ] || stop "$ADDRESS does not point anywhere yet. In your domain's DNS, add an A record for it with the value $value. Wait 10 minutes, then run this again."
  # Behind a load balancer the two differ and all is well, so a difference is named only once the address did not open.
  other=
  [ -z "$mine" ] || [ "$seen" = "$mine" ] || other="$ADDRESS points to $seen, but this server is $mine. In your domain's DNS, change its A record to $mine. Wait 10 minutes, then run this again."

  printf '%s {\n\treverse_proxy 127.0.0.1:8080\n}\n' "$ADDRESS" > "$DIR/Caddyfile" || failed "Saving the web settings"
  try 3 15 image caddy:2 || failed "Getting the web server"
  docker rm -f company-brain-web
  docker run -d --name company-brain-web --restart unless-stopped --network host \
    -v "$DIR/Caddyfile:/etc/caddy/Caddyfile:ro" -v company-brain-web:/data \
    --log-opt max-size=10m --log-opt max-file=3 caddy:2 || failed "Starting the web server"
  if ! try 30 5 opens; then
    [ -z "$other" ] || stop "$other"
    six=$(points_to AAAA)
    [ -z "$six" ] || stop "$ADDRESS also has an AAAA record in your domain's DNS, $six. Unless that is this server too, delete it. Wait 10 minutes, then run this again."
    why=$(docker logs --tail 60 company-brain-web 2>&1 | grep '"error"' | tail -n 2 | cut -c1-600)
    say ""
    say "NOT READY: the secure address did not open. In your cloud, check that ports 80 and 443 are open for this server, then run this again. If it stops here twice, send us these lines:"
    say "$why"
    exit 1
  fi

  say ""
  say "READY. Open https://$ADDRESS/admin"
}
main
