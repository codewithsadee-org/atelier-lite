# Cost Guardrails — Atelier Lite

## 1. Hard limit

The maximum **Devin AI spend** attributable to building this demo is **USD 100**. This includes any new Devin subscription charge required for the build and metered Fusion/model usage. Treat it as a hard ceiling, not a target to exhaust.

Third-party infrastructure charges (for example, any paid hosting or provider usage) are separate from this AI-agent budget. Use the relevant free tiers for the demonstration and do not activate a paid add-on without owner approval.

Target total: **USD 80**.

Contingency reserve: **USD 20**.

Existing subscriptions and included allowances should be accounted for accurately rather than assumed to be free. If a subscription is already active, distinguish its incremental cost for this project from any usage charges that are actually incurred.

## 2. Budget allocation

| Category | Planning allocation |
|---|---:|
| New Devin subscription, if required | Up to $20 |
| Agent usage for implementation | Up to $60 |
| Contingency for debugging / final fixes | $20 |
| **Maximum** | **$100** |

This is a spending envelope, not a prediction of an exact invoice. Actual cost depends on the account plan, Fusion Lead/Sidekick pairing, model rates, task duration, retries, and included usage.

## 3. Before the first agent task

Record:

- Current Devin subscription and whether a new subscription charge is required.
- Included usage available for the billing period.
- Exact Fusion Lead model and Sidekick model.
- Current metered pricing or credit conversion shown in the Devin account.
- Current project spend before this build begins.

Do not use third-party benchmark costs as a substitute for account-specific pricing.

## 4. Usage controls

- Start with repository reconnaissance before asking for implementation.
- Use one bounded task per feature or milestone.
- Include only the relevant documentation and files in each task.
- Avoid repeated broad prompts that ask the agent to re-read or rebuild the whole project.
- Require a short plan before expensive or cross-cutting tasks.
- Ask the agent to run focused checks before broad test suites.
- Review actual usage after each milestone.
- Reuse existing dependencies and components where possible.
- Do not add optional email, analytics, monitoring, or infrastructure work during the core build.
- Stop implementation once acceptance criteria pass; do not polish indefinitely.

## 5. Spend gates

Use these checkpoints:

| Checkpoint | Action |
|---|---|
| Before coding | Confirm subscription, model pairing, and remaining budget |
| After foundation | Review actual spend and remaining milestones |
| After storefront/cart | Decide whether remaining budget supports integrations |
| After Clerk | Review actual spend before database work |
| After Appwrite order flow | Prioritize only acceptance-critical fixes |
| Before deployment | Preserve enough reserve for a failed build or configuration issue |

If the next task could push the total above USD 80, require a cost review before proceeding. If projected total spend could approach USD 100, stop and ask the owner to approve a reduced plan. Never exceed USD 100 without explicit approval.

## 6. Feature priority when cost is tight

Preserve this order:

1. Build and deploy the public storefront.
2. Complete catalogue and variant selection.
3. Complete browser cart persistence.
4. Complete Clerk authentication.
5. Complete Appwrite order creation and customer ownership checks.
6. Complete order history.
7. Verify and fix acceptance-critical defects.

Visual refinements beyond a coherent, responsive design are lower priority than a correct authenticated order journey.

## 7. Stop conditions

Stop and report to the owner when:

- Account pricing is unclear.
- A task is expanding beyond the approved scope.
- The remaining budget cannot cover the next required milestone.
- Repeated retries are not resolving a defect.
- A new paid service or upgrade appears necessary.

The final report must state actual subscription cost, observed agent usage, any additional charges, and the remaining known limitations.
