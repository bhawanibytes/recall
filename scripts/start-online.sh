#!/usr/bin/env bash
# Starts the app and the worker together, because Render has one free service for both.
set -e

bun run migrate
bun run prepare-services

bun src/worker.ts &
bun --bun next start &

# Render sends TERM before it replaces this version. The worker finishes its files first
trap 'kill $(jobs -p); wait; exit 0' TERM

# If one of them stops, this script stops too, and Render starts both again
wait -n
exit 1
