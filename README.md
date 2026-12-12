# Content Automation Engine

A multi-tenant platform that turns keywords into published content. A niche (like "easy weeknight recipes" or "budget home decor") is configured with a brand voice, target audiences and visual styles. The engine then generates copy with LLMs on Azure AI Foundry, renders branded images, writes pin descriptions and full WordPress recipe posts, and publishes them to Pinterest and WordPress.

This began as a passion project to help my father with his affiliate marketing sites. It grew into a platform: his sites are its first tenant, with their data isolated from the platform, and new tenants and niches are onboarded through configuration rather than code changes.

## Example

From one keyword ("coconut pancakes") and one base photo, the engine produces a styled pin, its Pinterest title and description, and the WordPress recipe post the pin links to.

<table>
  <tr>
    <th>Base image</th>
    <th>Generated pin</th>
  </tr>
  <tr>
    <td><img src="./doc-assets/examples/coconut-pancakes-base.jpg" alt="Base photo of coconut pancakes with banana" width="420"></td>
    <td><img src="./doc-assets/examples/coconut-pancakes-pin.jpg" alt="Generated Pinterest pin: Fluffy Coconut Pancakes with Fresh Banana" width="280"></td>
  </tr>
</table>

The headline, tagline and watermark are rendered onto the photo using the niche's visual style. The copy comes from the LLM, written in the niche's persona for its target audiences.

## How it works

**Running today**

```
Scheduler ──(Redis queue)──► Channel Worker ──► Pinterest
  (cron per                  1. generate copy (Foundry LLM)
   integration profile)      2. render image (Pillow + visual style)
                             3. publish, record in Postgres / Blob Storage
```

Content workflows also run as CLI tools (`dev-tools/`): pin maker, WordPress uploader, title generator, style editor, account analytics and a LinkedIn strategist. Their logic lives in `common/workflows/`, so the Docker services can reuse it without duplicating code. New workflows are built and proven as tools first, then moved into services.

**Target architecture.** The next step splits the channel worker into separate generation, rendering and publication workers, and adds analytics collection, promotion and tenant reporting. Those services are scaffolded and consume their queues, but they don't do any work yet.

<details>
<summary>Target per-service flow</summary>

![System Architecture](./doc-assets/system-diagram.png)

</details>

**Stack:** Python (async, FastAPI, SQLAlchemy), PostgreSQL, Redis, Azure Blob Storage, Azure AI Foundry, Pillow, Docker, Azure Container Apps with Bicep IaC.

## Design decisions

**Tenant separated from platform.**
The project started as code for one set of sites. I pulled everything specific to my father's business (niches, keywords, prompts, brand watermark, visual styles, seed images) out of the code and into a tenant config folder, loaded into the database by a seed worker. The platform code knows nothing about any one tenant.

**Tenant isolation at the repository layer.**
Every tenant-scoped repository is constructed with a `tenant_id`, and every read and delete is filtered by it.
*Tradeoff:* isolation depends on application code. Postgres row-level security would enforce it in the database as well.

**A single scheduler owns all timing.**
Workers never decide *when* to run. They react to messages. Cadence lives in the `schedules` table, per integration profile (tenant × niche × channel), so changing how often a niche posts is a data change.

**Pluggable providers behind interfaces.**
The LLM, blob storage, message broker and distribution channels are interfaces resolved through a `ProviderRegistry`. Local implementations let the pipeline run without paid APIs, and adding a channel means writing one class.

**Credentials resolve from niche to tenant.**
Each affiliate site is its own brand account, so channel credentials can be set per niche, with a fallback to tenant-level credentials. Partial unique indexes in Postgres enforce this. OAuth refresh tokens are encrypted at rest with Fernet. Pinterest calls retry with tenacity.

**Tools first, services second.**
Business logic goes in `common/workflows/`, and each `dev-tools/` entry is a thin CLI around it. That way a workflow can be used in real work before it gets a queue and a container.

## Status

**Working:** the Scheduler → Channel Worker → Pinterest pipeline; the CLI workflows for Pinterest, WordPress and LinkedIn; the multi-tenant data model and seed worker; the Management API with auth; Bicep infrastructure for Azure Container Apps.

**Known limitations, and what I'd change next:**
- **Message delivery is at-most-once.** Workers use `BLPOP`, so a worker that crashes mid-job loses that message. The next step is Redis Streams with consumer groups, acknowledgements and a dead-letter queue.
- Generation, rendering and publishing run in one worker. They should be split so each stage can retry and scale on its own.
- Analytics, promotion and reporting services are scaffolded only. Rule-based evaluators for publication and promotion metrics are written but not yet wired in.
- No video rendering, and no alerting on queue depth or worker health yet.

**Not in scope for the MVP:** SaaS billing and plans, a pass-through "post as-is" mode, keyword research automation, and automatic web page creation.

## Docs

- [Local development and debugging](./docs/local-development.md)
- [Onboarding tenants, niches and keywords](./docs/onboarding.md)
- [Azure deployment](./docs/deployment.md)
- [Testing](./docs/testing.md)
- [Data model (ERD)](./docs/data-model.md)
