# Local Development

## Prerequisites

The following applications are requirements:
- [VS Code](https://code.visualstudio.com/download)
- [Docker Desktop](https://docs.docker.com/desktop/#next-steps)
- [Microsoft Azure Storage Explorer](https://azure.microsoft.com/en-us/products/storage/storage-explorer#Download-4)
- Git e.g. [GitHub Desktop](https://github.com/apps/desktop)

Install Recommended Extensions when VS Code opens

## Getting Started For Local Development

1. **Download and install Docker Desktop**
    Visit the [Docker website](https://www.docker.com/products/docker-desktop/)

2. **Ensure the following API keys / secrets are in place under `<app root>/secrets/`**
    - azure-foundry-proj-default-api-key.txt
    - openai-api-key.txt

3. Copy `config/local/variables.env.example` to `config/local/variables.env` and fill it in
4. Run `make setup` at project root
5. Open VS Code
6. Edit as needed
7. Run `make local` for full builds. Run `make help` for the rest of the commands
8. Sample tenant data lives in `config/tenants/dev-tenant/` and is loaded by the seed worker

## Debugging and Dev Containers
### Steps
1.	Define a devcontainer.json which defines how that container will be spun up. The route our project is going with is by building the shared `infra/docker/Dockerfile` with the service's `SERVICE_NAME` build arg so that means any special configurations done in the project root docker-compose needs to be replicated e.g. environment variables, networks (a1) . Also ensure any env file is also included and dependent packages are loaded
2.	The service being ran in dev container is ran separate to other so this means the developer at this moment has to manually start up services in the right order as seen in Dependency Order below
```bash
# These are the services in order of dependency. This sequence is important when needing to start a dev container
# This should be kept up to date as new containers/services are added and removed
  docker compose --env-file ./config/local/variables.env up --build -d --no-deps db
  docker compose --env-file ./config/local/variables.env up --build -d --no-deps redis
  docker compose --env-file ./config/local/variables.env up --build -d --no-deps seed-worker
  docker compose --env-file ./config/local/variables.env up --build -d --no-deps scheduler
  docker compose --env-file ./config/local/variables.env up --build -d --no-deps channel-worker
```
3.	Ensure Dev Containers extension is installed
4.	Startup containers in right order via terminal and “Reopen in container” for the container you want to debug. YOU CAN TYPE ">Dev Containers:Reopen In Container" in VS Code
5.	Start Python Debugger via the following command
```bash
PYTHONPATH=/app/services/channel-worker:/app/common/src:/app python -Xfrozen_modules=off -m debugpy --listen 0.0.0.0:5678 --wait-for-client -m channel_worker.app
```
6.	Run -> Start Debugging : if launch.json file is not already in place then select Python Debugger -> Remote Attach -> localhost -> 5678 (or what ever is configured in devcontainer.json)
7.	Happy Debugging!


*a1 On the note of networks, my early research shows that in its simplest form you can only connect to one network without extra steps so I made a special development network for ease of local development*

### Tracking Logs On Local

Once docker containers are running you can track logs by running
```bash
make logs
```

> **Note:** `.devcontainer/devcontainer.json` still points at the retired `content-generation-worker` Dockerfile and `config/dev`. Update it to `infra/docker/Dockerfile` (with `SERVICE_NAME`) and `config/local/variables.env` before using it.
