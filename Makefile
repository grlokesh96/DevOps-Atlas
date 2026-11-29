# Common local development commands for DevOps-Atlas
.PHONY: help install dev build start test lint audit docker-build docker-run clean

help:
	@echo "Targets: install dev build start test lint audit docker-build docker-run clean"

install:
	npm ci

dev:
	npm run dev

build:
	npm run build

start:
	npm run start

test:
	npm test

lint:
	npm run lint

audit:
	npm audit --audit-level=high

docker-build:
	docker build -t devops-atlas:local .

docker-run:
	docker run --rm -p 3000:3000 devops-atlas:local

clean:
	rm -rf .next coverage
