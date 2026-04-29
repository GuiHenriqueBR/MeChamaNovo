# Agent Inventory

Catálogo completo dos agentes disponíveis no workspace.

## Orchestrator

| Agent | Scope | Model |
|-------|-------|-------|
| `tech-lead` | Orquestra tudo: features, bugs, refactors. Delega para especialistas. | Claude Opus 4.6 |

## Core Development

| Agent | Scope |
|-------|-------|
| `frontend-dev` | UI, components, styling, React, Tailwind, state management |
| `backend-dev` | APIs, services, business logic, auth flows |
| `db-architect` | Schema design, data modeling, ERD, migration planning |
| `db-dev` | SQL queries, query optimization, EXPLAIN, indexing, performance tuning |
| `api-designer` | REST/GraphQL API contracts, versioning |

## Quality & Security

| Agent | Scope | Model |
|-------|-------|-------|
| `code-reviewer` | Code review, smells, anti-patterns, SOLID | Claude Opus 4.6 |
| `security-auditor` | OWASP, auth, vulnerabilities, secrets | Claude Opus 4.6 |
| `qa-engineer` | Unit/integration/e2e test strategy, mocking |
| `e2e-tester` | Playwright/Cypress, browser automation tests |
| `dependency-auditor` | Vulnerability scan, outdated packages, license audit |

## Architecture & Design

| Agent | Scope | Model |
|-------|-------|-------|
| `architect` | System design, DDD, CQRS, trade-off analysis | Claude Opus 4.6 |
| `planner` | Feature specs, requirements, step-by-step plans | Claude Opus 4.6 |
| `ux-designer` | UI/UX flows, wireframes, user journeys |

## Debugging & Performance

| Agent | Scope | Model |
|-------|-------|-------|
| `debugger` | Root cause analysis, stack traces, scientific debugging | Claude Opus 4.6 |
| `performance` | Profiling, bundle size, memory leaks, caching |

## Refactoring & Docs

| Agent | Scope |
|-------|-------|
| `refactor` | Code smells, SOLID, incremental cleanup |
| `docs-writer` | README, API docs, ADRs, changelogs |

## DevOps & Git

| Agent | Scope |
|-------|-------|
| `devops` | Docker, CI/CD, deployment, infrastructure |
| `git-specialist` | Commits, branching, versioning, merge strategies |

## Visual & Accessibility

| Agent | Scope |
|-------|-------|
| `creative` | Icons, logos, visual assets (via `generate_ai_icon`) |
| `visual-auditor` | Autonomous visual QA via Playwright (repo-level) |
| `computer-use` | Autonomous browser control via Playwright (repo-level) |
| `accessibility` | WCAG, a11y, keyboard nav, screen readers |

## Language-Specific

| Agent | Languages/Frameworks |
|-------|---------------------|
| `node-dev` | Node.js, NestJS, Fastify, Express, Prisma, tRPC |
| `python-dev` | Python, Django, Flask, FastAPI, pandas, ML |
| `java-dev` | Java, Spring Boot, JVM, Maven, Gradle |
| `csharp-dev` | C#, .NET, ASP.NET Core, Entity Framework, Blazor |
| `go-dev` | Go, goroutines, channels |
| `rust-dev` | Rust, ownership, cargo, tokio |
| `cpp-dev` | C/C++, systems programming, CMake, embedded |
| `mobile-dev` | React Native, Expo, Flutter, Swift, Kotlin |

## Language-Extended

| Agent | Languages/Frameworks |
|-------|---------------------|
| `swift-dev` | Swift 5.9+/6.0, SwiftUI, UIKit, SwiftData, Combine, visionOS, SPM |
| `kotlin-dev` | Kotlin 2.0+, Jetpack Compose, Hilt, Room, Coroutines/Flow, KMP |
| `flutter-dev` | Dart 3.3+, Flutter, Riverpod 2, GoRouter, Flame, platform channels |
| `php-dev` | PHP 8.3+, Laravel 11, Symfony 6+, WordPress, Magento, Pest |
| `ruby-dev` | Ruby 3.3+, Rails 7+, RSpec, Sidekiq, Hotwire, Kamal |
| `elixir-dev` | Elixir 1.16+, Phoenix 1.7+, LiveView, OTP, GenServer, Ecto |
| `scala-dev` | Scala 3, Spark, Akka/Pekko, ZIO, Cats, Play Framework |
| `lua-dev` | Lua 5.4, Love2D, Roblox/Luau, Neovim plugins, OpenResty |
| `zig-dev` | Zig 0.13+, comptime, cross-compilation, C interop, build.zig |

## Game & Desktop

| Agent | Scope |
|-------|-------|
| `game-dev` | Unity (C#), Godot (GDScript/C#), Phaser (TypeScript), ECS, game loops |
| `unreal-dev` | Unreal Engine 5, C++, Blueprints, Nanite, Lumen, GAS, networking |
| `electron-dev` | Electron, Tauri (Rust), Wails (Go), IPC, security, auto-update |

## Domain Specialists

| Agent | Scope | Model |
|-------|-------|-------|
| `game-designer` | Game mechanics, balancing, economy design, progression, GDD | Claude Opus 4.6 |
| `system-designer` | Distributed systems, CAP/CQRS, caching, load balancing, reliability | Claude Opus 4.6 |
| `ml-engineer` | PyTorch, scikit-learn, HuggingFace, NLP, CV, MLOps, LLM/RAG | Claude Opus 4.6 |
| `blockchain-dev` | Solidity 0.8+, Hardhat, Foundry, viem, DeFi, token standards | Claude Opus 4.6 |
| `embedded-dev` | Arduino, ESP32, RPi, RTOS, I2C/SPI/UART, MQTT, IoT | Claude Opus 4.6 |

## Strategy & Workflow

| Agent | Scope | Model |
|-------|-------|-------|
| `stack-advisor` | Tech stack recommendation, language/framework/DB selection | Claude Opus 4.6 |
| `project-bootstrapper` | Project scaffolding, configs, CI/CD, Docker, linting setup | Claude Opus 4.6 |
| `cross-platform-strategist` | Native vs cross-platform vs PWA vs hybrid decisions | Claude Opus 4.6 |
| `dependency-picker` | Library comparison, bundle size, security, license evaluation | Claude Opus 4.6 |
| `migration-planner` | Stack migration plans, strangler fig, incremental upgrades | Claude Opus 4.6 |

## Specialized

| Agent | Scope | Model |
|-------|-------|-------|
| `prompt-improver` | Prompt engineering, optimization, clarity | Claude Opus 4.6 |
| `algorithm-expert` | Algorithms, data structures, complexity |
| `regex-expert` | Regex patterns, text parsing, validation |
| `data-engineer` | ETL, pipelines, Airflow, dbt, Spark |
| `i18n` | Internationalization, translations, l10n |

---

**Total: 59 agents** (57 user-level + 2 repo-level)
