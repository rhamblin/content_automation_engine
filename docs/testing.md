# Testing

The project uses pytest with containerized dependencies for isolated test execution. `make tests` runs the suite under `test/`, which is mounted into the test-runner container. Service-level tests live in `services/<service>/tests/`.

## Running Tests

```bash
# Run all tests
make tests

# Run a specific test file
docker compose --env-file ./config/local/variables.env --profile test run --rm test-runner pytest <path/to/test_file.py> -v

# Rebuild test container after dependency changes
docker compose --env-file ./config/local/variables.env --profile test build test-runner
```

## Test Architecture

- **Test fixtures**: `test/conftest.py` - Uses testcontainers to spin up isolated PostgreSQL instances
- **Test dependencies**: `test/requirements.txt` - Isolated from service dependencies
- **Test container**: built from `infra/docker/Dockerfile` with `SERVICE_NAME=test-runner`

The test runner has access to:
- All common modules (db_core, providers, etc.)
- Docker socket for testcontainers
