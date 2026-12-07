.DEFAULT_GOAL := help

PNPM := pnpm
DEV_PORT := 27552

.PHONY: help dev build registry deploy

help:
	@echo "One UI | Animated React components and shadcn registry"
	@echo ""
	@echo "  make dev        Start Next.js at http://127.0.0.1:$(DEV_PORT)"
	@echo "  make build      Build the site and registry"
	@echo "  make registry   Generate the shadcn registry JSON files"
	@echo "  make deploy     Build and deploy to Cloudflare Workers"

dev:
	@command -v $(PNPM) >/dev/null || { echo "pnpm is required" >&2; exit 1; }
	@command -v lsof >/dev/null || { echo "lsof is required" >&2; exit 1; }
	@lock_file=.next/dev/lock; \
	owner=$$(id -un); \
	port_pids() { lsof -t -nP -a -iTCP:$(DEV_PORT) -sTCP:LISTEN "$$@"; }; \
	lock_pids() { lsof -t -nP -a "$$@" "$$lock_file" 2>/dev/null; }; \
	lock_pid=$$(node -e 'try { const { pid } = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8")); if (Number.isSafeInteger(pid) && pid > 1) console.log(pid); } catch {}' "$$lock_file") || exit 1; \
	pids=$$({ port_pids; if [ -n "$$lock_pid" ]; then lock_pids -p "$$lock_pid"; fi; } | sort -u); \
	if [ -n "$$pids" ]; then \
		owned_pids=$$({ port_pids -u "$$owner"; if [ -n "$$lock_pid" ]; then lock_pids -p "$$lock_pid" -u "$$owner"; fi; } | sort -u); \
		if [ "$$pids" != "$$owned_pids" ]; then \
			echo "Cannot stop all processes using TCP $(DEV_PORT) or the One UI dev lock: $$pids" >&2; \
			exit 1; \
		fi; \
		echo "Stopping processes using TCP $(DEV_PORT) or the One UI dev lock: $$pids"; \
		kill $$pids; \
		for attempt in 1 2 3 4 5 6 7 8 9 10; do \
			if ! port_pids >/dev/null && ! lock_pids >/dev/null; then break; fi; \
			sleep 0.2; \
		done; \
		if port_pids >/dev/null || lock_pids >/dev/null; then \
			echo "TCP port $(DEV_PORT) or the One UI dev lock is still in use" >&2; \
			exit 1; \
		fi; \
	fi; \
	exec $(PNPM) run dev --hostname 127.0.0.1 --port $(DEV_PORT)

build:
	@$(PNPM) run build

registry:
	@$(PNPM) run registry:build

deploy:
	@$(PNPM) run deploy
