# NIRNAY — Decision-to-Delivery Intelligence

**From Decision to Outcome.**

[![Platform](https://img.shields.io/badge/Platform-Atlassian%20Forge-0052CC)](https://developer.atlassian.com/platform/forge/)
[![Language](https://img.shields.io/badge/Language-TypeScript-3178C6)](https://www.typescriptlang.org/)
[![Production](https://img.shields.io/badge/Production-2.0.0-orange)](#release-status)
[![Tests](https://img.shields.io/badge/Local%20tests-64%20passed-brightgreen)](#testing-and-quality)

NIRNAY connects approved decisions in Confluence with engineering work in Jira, detects inconsistencies, recommends evidence-backed corrections, enables human-approved actions and independently verifies the resulting work-item state.

Built for **Atlassian Codegeist 2026 — Apps for Software Teams** by **Badal Kumar Sahu**.

> **Release note:** The core workflow and Rovo integration were live-verified in development. Production deployment and distribution succeeded, but independent clean-workspace installation and outstanding privacy compliance work remain release blockers. This project verifies documented requirement consistency, not underlying source-code implementation.

## Table of contents

- [Problem and solution](#problem-and-solution)
- [Features](#features)
- [How it works](#how-it-works)
- [Verified demonstration](#verified-demonstration)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Installation and evaluator guide](#installation-and-evaluator-guide)
- [Local development](#local-development)
- [Security and privacy](#security-and-privacy)
- [Testing and quality](#testing-and-quality)
- [Release status](#release-status)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Documentation](#documentation)
- [Creator and acknowledgements](#creator-and-acknowledgements)

## Problem and solution

Software teams document architecture decisions, security requirements, API contracts and engineering commitments in Confluence, while tracking implementation in Jira. As work evolves, the two sources can diverge. A Jira issue may contradict an approved decision, an important commitment may lack an owner, or a requirement may have no implementation link.

Traditional task tracking tells teams what work is planned or completed. NIRNAY adds an evidence-backed intelligence layer focused on whether work-item requirements remain aligned with documented decisions.

NIRNAY is designed to reduce avoidable rework, improve traceability and strengthen engineering governance. These are intended benefits, not measured customer outcomes.

## Features

| Capability | Description |
| --- | --- |
| Decision discovery | Retrieve relevant Confluence decisions, ownership and commitments. |
| Relationship mapping | Connect decisions to Jira work using references and supporting evidence. |
| Execution intelligence | Detect supported contradictions and missing or inconsistent requirements. |
| Evidence-backed recommendations | Explain findings and propose supported corrective actions. |
| Approval Centre | Require explicit authorized human approval before supported mutations. |
| Restricted execution | Apply narrowly scoped changes with authorization, freshness and duplicate checks. |
| Independent verification | Re-fetch the Jira issue and verify expected document content. |
| Persistent audit | Retain approval, execution and verification evidence in Forge storage. |
| Rovo Decision Investigator | Investigate decision alignment using natural language and connected evidence. |
| Workspace configuration | Select Jira projects and Confluence spaces; configure authorized execution restrictions. |

### Supported detection scenarios

The following categories have local automated test coverage; not all have been independently validated against live records:

- Conflicting architecture decisions and superseded technology choices.
- Missing implementation links and unassigned commitments.
- Blocked dependencies and outdated requirements.
- API specification, security and infrastructure inconsistencies.

Automated correction is intentionally narrower than detection and is constrained to supported, authorized changes.

### Application navigation

| Section | Purpose |
| --- | --- |
| Overview | Workspace intelligence and alignment summaries |
| Decision Explorer | Decisions, ownership and related work |
| Execution Intelligence | Findings, evidence and recommendations |
| Approval Centre | Review and approve supported proposals |
| Verification | Independently verified work-item state |
| Audit Trail | Persistent governance evidence |
| Settings | Workspace targeting, diagnostics and execution configuration |

## How it works

```mermaid
flowchart LR
    A[Discover] --> B[Extract] --> C[Connect] --> D[Detect]
    D --> E[Explain] --> F[Recommend] --> G{Human approval}
    G -->|Approved and authorized| H[Execute]
    G -->|Rejected or unauthorized| X[No mutation]
    H --> I[Independent verification] --> J[Audit]
```

The application retrieves permission-accessible source records, extracts decision information, connects related work, evaluates supported rules and explains findings. A supported proposal can only proceed through the restricted execution path after human approval and backend validation. The resulting Jira state is independently retrieved and checked; failed or ambiguous verification must not be represented as success.

## Verified demonstration

A dedicated development scenario connected **ADR-042 — Approved Database Architecture** in Confluence to Jira issue **NIR-1**.

| Stage | Recorded outcome |
| --- | --- |
| Approved decision | PostgreSQL is the mandatory database technology. |
| Original Jira requirement | Implement the database layer using MongoDB as the primary database. |
| Detection | NIRNAY identified the contradiction and presented evidence. |
| Recommendation | Replace MongoDB with PostgreSQL in the supported requirement. |
| Approval | An authorized human reviewed and approved the proposal. |
| Execution | The restricted Jira description update succeeded. |
| Verification | Independent retrieval confirmed the expected content; SHA-256 hashes matched. |
| Preservation | Decision reference, acceptance criteria and unrelated issue information were retained. |
| Audit | Approval, execution and verification evidence persisted after refresh and deployment. |
| Rovo | The Decision Investigator was invoked and confirmed PostgreSQL alignment. |

**Before:**

> Implement the database layer using MongoDB as the primary database.

**After:**

> Implement the database layer using PostgreSQL as the primary database.

The supported database mismatch was no longer detected. The demonstration proves Jira requirement alignment, not that the database implementation or source code was changed.

The recorded targeted demonstration scan completed in 585 ms for five Confluence pages and one Jira issue. This is a single observed result, not a general performance benchmark.

## Architecture

```mermaid
flowchart TD
    U[User in Jira] --> UI[Forge Custom UI]
    UI --> R[Forge resolver]
    R --> P[Permission-aware integration layer]
    P --> J[Jira REST API]
    P --> C[Confluence REST API]
    R --> D[Deterministic decision intelligence]
    D --> E[Evidence and recommendations]
    E --> G[Human governance and authorization]
    G --> X[Restricted execution]
    X --> J
    X --> V[Independent retrieval and verification]
    V --> J
    G --> S[Forge persistent storage]
    V --> S
    R --> S
    A[Rovo Decision Investigator] --> R
```

This diagram describes the logical architecture, not an exact deployment topology. The installed application uses Forge Custom UI and backend resolvers; the standalone development environment is not a production runtime dependency.

## Technology stack

| Technology | Role |
| --- | --- |
| Atlassian Forge / Custom UI / Resolver | Installed application and backend integration |
| Jira and Confluence REST APIs | Permission-aware source access and restricted Jira updates |
| Forge KVS | Persistent configuration, approval and audit records |
| Atlassian Rovo | Conversational decision investigation |
| React and TypeScript | User interface and typed application logic |
| Vite | Forge frontend build tooling |
| Next.js | Standalone development and testing environment |
| Node.js and npm | Development tooling |
| SHA-256 | Expected versus observed document-content verification |
| ESLint and automated tests | Code quality and regression validation |

## Installation and evaluator guide

### Prerequisites

- An authorized Atlassian Cloud workspace with Jira and Confluence.
- An administrator or other authorized installer able to grant required app permissions.
- Access to the project and space being evaluated.

### Install NIRNAY

1. Open the genuine Forge distribution URL supplied with the Devpost submission or in `docs/INSTALL_URL.txt` (if included in your authorized distribution package).
2. Review the application identity and requested permissions.
3. Select an eligible authorized workspace and complete installation.
4. Open NIRNAY from the Jira Apps navigation.
5. Review onboarding and integration diagnostics.
6. Select the Jira project and Confluence space, then run a scan.
7. Inspect discovered decisions, linked work and supporting evidence.

The installation landing page was validated, but a separate clean production installation has not yet been verified. An existing development installation may conflict with production installation on the same site. Do not remove an existing installation or modify an unrelated workspace merely to test this application.

**Detailed evaluator instructions:** [Judge setup guide](docs/JUDGE_SETUP.md).

### Reproduce the demonstration safely

In a dedicated authorized test workspace, create an approved Confluence architecture decision specifying PostgreSQL and a linked Jira issue specifying MongoDB. Include an explicit decision reference and link. Configure the scan, inspect the contradiction and review the proposal.

Production starts in read-only mode. If testing a supported correction, an authorized administrator must configure the permitted reviewer and execution restrictions. Approve the specific proposal, execute through NIRNAY, inspect the independently retrieved result and review the audit trail. Never use unrelated organizational records for destructive or mutation tests.

## Local development

### Prerequisites

- Git, Node.js and npm compatible with the repository configuration.
- Atlassian Forge CLI and an authorized Atlassian developer account for Forge operations.
- An authorized development workspace.

### Standalone application

From the repository root:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000` if the development server reports that address. The standalone environment is intended for development and testing; it is not a substitute for installed Forge validation.

### Forge application

From the repository root:

```bash
cd forge-app
npm ci
npm run build
forge whoami
forge lint
```

Inspect `package.json` in each directory for the current scripts (`npm run`). Use the existing manifest and authorized app registration. Do not register a new application or replace an existing app ID unintentionally.

For an authorized development deployment, after successful builds and validation:

```bash
forge deploy --environment development
```

Use the official Forge installation or upgrade procedure for your authorized site. Review permission changes before consent. Production deployment and distribution are separate release operations and require explicit authorization.

Windows PowerShell users can use `npm.cmd` and `forge.cmd` if script execution policies block the corresponding PowerShell wrappers.

### Configuration

See [environment setup](docs/ENVIRONMENT_SETUP.md) and [deployment documentation](docs/DEPLOYMENT.md) for repository-specific settings. Use secure environment configuration for optional external services. Never commit `.env` files containing secrets, API tokens, private installation details or recovery archives.

The installed Forge runtime must not depend on personal Atlassian API tokens, localhost or development-only reviewer identifiers. Optional Gemini functionality has a deterministic fallback; Resend delivery has not been live-verified.

## Security and privacy

NIRNAY is designed around permission-aware retrieval, backend authorization, installation-specific reviewer restrictions, read-only production defaults, explicit approval, freshness checks, duplicate-execution protection and independent verification.

Configuration changes invalidate relevant approvals. Supported mutations are deliberately restricted. Rovo and other intelligence interfaces must not bypass the governance workflow.

- [Public privacy notice](https://nirnay-privacy-notice.mirroredolive2.chatgpt.site)
- [Security documentation](docs/SECURITY.md)
- [Privacy review](docs/PRIVACY_REVIEW.md)

Automated personal-data reporting and erasure handling remain outstanding production compliance work. A locally tested privacy update requires major-version permission approval and has not been deployed. Do not represent the current release as fully privacy-compliant or ready for unrestricted enterprise adoption.

Report security concerns privately to the creator; do not include credentials or sensitive organizational data in public issues.

## Testing and quality

| Quality gate | Latest reported result |
| --- | --- |
| Automated tests | 64 passed (latest local codebase) |
| Browser scenarios | 2 passed |
| TypeScript | Passed |
| ESLint | Passed |
| Both production builds | Passed |
| Dependency audits | Zero reported vulnerabilities at time of testing |

The deployed production 2.0.0 release was validated with 58 automated tests before the subsequent local privacy changes. Zero reported dependency vulnerabilities is not a guarantee of application security.

Run the repository-defined test, type-check, lint and build scripts in both the root and `forge-app` directories. Use `npm run` to discover the exact available script names, and consult [the test report](docs/TEST_REPORT.md) for the validated commands and results. Live failure scenarios have not all been deliberately reproduced against organizational records.

## Release status

| Component | Status |
| --- | --- |
| Development 3.3.0 | Deployed; core workflow live-verified |
| Production 2.0.0 | Deployed successfully |
| Forge distribution | Enabled; installer landing page validated |
| Production startup and clean installation | Pending independent validation |
| Jira, Confluence, Forge storage | Live development verified |
| Human approval, correction, verification and audit | Live development verified |
| Rovo agent and action | Live development verified |
| Teamwork Graph | Registration and query configuration outstanding |
| External MCP | Client invocation and administrator enablement outstanding |
| Gemini | Deterministic fallback verified; live inference unverified |
| Resend | Preserved; live delivery unverified |
| Runs on Atlassian | Not eligible in current external-egress configuration |
| Privacy update | Locally tested; permission approval and deployment pending |
| Demonstration video | Private 4:30 review cut created; publication pending |

## Known limitations

- Detection is bounded by supported rules and accessible source information; it is not exhaustive.
- Verification covers documented Jira work-item content, not source code, builds or deployed software behavior.
- Automated corrections are constrained to supported, explicitly authorized scenarios.
- Production startup and clean-workspace installation are not yet independently verified.
- Outstanding personal-data reporting and erasure obligations must be addressed before broader use.
- The private demonstration film uses labelled frontend replays and historical evidence because original live recordings were unavailable. Its Rovo response is summarized, not original live footage.

## Roadmap

- Complete production installation validation and privacy hardening.
- Expand configurable decision policies and supported detection scenarios.
- Complete Teamwork Graph and external MCP validation.
- Extend Rovo investigation capabilities while preserving human governance.
- Explore source-code, pull-request and CI/CD evidence integration.
- Introduce continuous decision monitoring and governance analytics.
- Evaluate Forge-native feedback and future Runs on Atlassian eligibility.
- Validate business outcomes with real software teams.

## Documentation

| Document | Purpose |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | System design |
| [Environment setup](docs/ENVIRONMENT_SETUP.md) | Configuration and prerequisites |
| [API integrations](docs/API_INTEGRATIONS.md) | Integration details and verification status |
| [Deployment](docs/DEPLOYMENT.md) | Forge release procedures |
| [Security](docs/SECURITY.md) | Governance and security controls |
| [Privacy review](docs/PRIVACY_REVIEW.md) | Outstanding compliance work |
| [Test report](docs/TEST_REPORT.md) | Quality evidence |
| [Demo guide](docs/DEMO_GUIDE.md) | Demonstration workflow |
| [Judge setup](docs/JUDGE_SETUP.md) | Evaluator onboarding |
| [Implementation tracker](docs/IMPLEMENTATION_TRACKER.md) | Feature and release status |
| [Competitive analysis](docs/COMPETITIVE_ANALYSIS.md) | Product differentiation |
| [Codegeist submission](docs/CODEGEIST_SUBMISSION.md) | Competition preparation |

The demonstration video is reported at `docs/film/NIRNAY.mp4` in the local project. A public video URL should be added after review and authorized publication. Do not publish internal incident reports, recovery archives, secrets or private workspace evidence.

## Creator and acknowledgements

**Badal Kumar Sahu**

- [Portfolio](https://badalsahu200ns-png.github.io/)
- [LinkedIn](https://linkedin.com/in/badalsahu200ns)

Built using Atlassian Forge, Jira, Confluence and Rovo. NIRNAY is an independent competition project; it does not imply Atlassian endorsement.

### License and contributions

No license is asserted by this README. Consult the repository's license terms, if present, before copying, redistributing or modifying the project. Contact the creator for contribution and usage permissions.

---

**NIRNAY — From Decision to Outcome.**
