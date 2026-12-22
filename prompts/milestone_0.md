We are beginning Milestone 0 — Repository Reconnaissance for Atelier Lite.

This is an existing GitHub repository. Your task is to inspect its current state, compare it with the approved Atelier Lite project documentation, and present a concise evidence-based baseline report and the smallest sensible implementation sequence.

IMPORTANT: THIS IS A STRICTLY READ-ONLY TASK.

Do not edit, create, delete, rename, format, or move any files. Do not install, remove, or upgrade dependencies. Do not change configuration, package scripts, lockfiles, documentation, or source code. Do not commit, push, switch branches, reset, stash, or change Git state. Do not begin Milestone 1 or implement any feature.

Do not use subagents, delegate work, or run parallel agents. Keep this as one bounded reconnaissance task.

Do not invoke Clerk, Appwrite, or any other external-service MCP tools. Do not create or configure provider resources. Do not access account dashboards or perform external actions.

Do not inspect the contents of .env, .env.local, other local environment files, credentials files, secret stores, tokens, passwords, API keys, or private keys. Do not print, quote, or log secret values. You may identify required environment-variable NAMES from project documentation or safe example files, but never read or reveal their values. If a configuration value cannot be verified safely, report it as unverified or requiring owner setup.

If the approved project documentation is not available in the repository or task context, stop and report exactly which documents are unavailable. Do not guess their contents or silently substitute older documentation.

Read the repository instructions and the relevant approved project documents, including where available:
- AGENTS.md
- README.md
- docs/PROJECT_BRIEF.md
- docs/REQUIREMENTS.md
- docs/ARCHITECTURE.md
- docs/PROJECT_DECISIONS.md
- docs/DATA_MODEL.md
- docs/API_CONTRACTS.md
- docs/AUTHENTICATION_SECURITY.md
- docs/INTEGRATIONS_SETUP.md
- docs/DESIGN_GUIDELINES.md
- docs/TESTING_ACCEPTANCE.md
- docs/DEPLOYMENT.md
- docs/COST_GUARDRAILS.md
- IMPLEMENTATION_PLAN.md or docs/IMPLEMENTATION_PLAN.md, depending on the actual repository layout

Inspect the current repository without changing it. At minimum, review:
1. Current Git branch and working-tree status. Do not change either.
2. Top-level repository structure and relevant source directories.
3. package.json, the existing lockfile, and the package manager indicated by the repository.
4. Available package scripts. Do not invent scripts or run package installation.
5. Next.js, TypeScript, Tailwind CSS, shadcn/ui, and other relevant configuration files where present.
6. Existing app routes, pages, components, styles, and feature modules relevant to Atelier Lite.
7. Existing tests and test configuration, if present.
8. Safe example configuration and documented environment-variable names only. Do not inspect real environment-file values.

Compare what you actually find with the approved Atelier Lite requirements. The intended product is a minimal fashion storefront with a static catalogue, product details and variants, search/filter/sort, a browser-persisted cart, Clerk authentication, protected checkout, simulated checkout, Appwrite TablesDB order persistence, and customer order history. The intended stack and boundaries are in the approved documents. Do not assume any of these features are implemented just because they are described in the documentation.

Return one report with these sections:

A. Repository snapshot
- Repository identity if visible, branch, and working-tree state.
- Relevant top-level structure.
- Any limits on what you could inspect.

B. Existing technical foundation
- Framework and versions where safely visible.
- Package manager and lockfile.
- Important dependencies and configuration.
- Available scripts, quoting their exact names and purpose.
- Existing routing, styling, component, and test conventions.
- Cite file paths or configuration evidence for material claims.

C. Implementation status against the approved requirements
For each relevant area, classify it as:
- Implemented
- Partially implemented
- Missing
- Unverified

Include concise evidence (file paths, configuration entries, or other inspected facts). Do not infer functionality from a filename alone. If you did not inspect enough to confirm a status, use Unverified.

D. Gaps and discrepancies
- Compare the current repository with the approved documentation.
- Identify conflicting package, framework, configuration, or implementation conventions.
- Separate confirmed gaps from uncertainties.

E. Provider and environment prerequisites
- Identify the Clerk and Appwrite setup prerequisites described in the documentation.
- List only required environment-variable names, if discoverable safely.
- Mark whether setup is verified, absent, or unverified based on safe evidence.
- Do not invoke MCP tools or access provider accounts.

F. Risks and open questions
- List concrete, project-specific risks and explain their evidence or uncertainty.
- Identify any scope conflicts or proposed additions that require owner approval.
- Do not turn speculative concerns into confirmed defects.

G. Smallest sensible implementation sequence
- Follow the eight approved implementation milestones in IMPLEMENTATION_PLAN.md.
- Do not rename, combine, or expand the approved milestones.
- For the next milestone and any important dependencies, state the goal, likely affected files/modules, acceptance criteria, and the narrowest useful verification commands or browser checks.
- Identify likely dependency changes only when there is evidence they may be needed. Do not recommend unrelated upgrades.
- State likely cost impact qualitatively only; do not estimate an invoice or inspect billing rates.

H. Verification commands available
- List existing commands that appear suitable for later linting, type-checking, testing, or building.
- Do not run commands that install dependencies, generate files, change repository state, or have unclear side effects during this read-only milestone.

I. Owner review items
- List decisions or blockers that require the project owner's review before implementation.

J. Read-only confirmation
- Confirm whether you made any file changes, dependency changes, Git changes, commits, provider changes, or external MCP calls. The expected answer is none.

Important reporting rules:
- Be concise but specific.
- Distinguish verified facts, inferences, and unknowns.
- Support findings with paths or evidence wherever possible.
- If a required document or part of the repository is inaccessible, say so.
- Do not create a report file; present the report in this Devin task conversation only.
- Stop after presenting the report and implementation sequence. Wait for owner review. Do not start implementation.
