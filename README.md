# Directus Test Dashboard

This project is a test dashboard using Directus as a Headless CMS, backed by PostgreSQL and Redis. It includes scripts for seeding data and verifying the integration.

## Prerequisites

- [Docker](https://www.docker.com/)
- [Node.js](https://nodejs.org/) (for running local scripts)

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```

2.  **Environment Variables:**
    Copy `.env.example` to `.env` and update the values if necessary.
    ```bash
    cp .env.example .env
    ```
    > **Note:** The default values in `.env.example` are set up to work out-of-the-box with the provided `docker-compose.yml`.

3.  **Start the services:**
    ```bash
    docker-compose up -d
    ```
    This will start Directus, PostgreSQL, and Redis. Directus will be available at `http://localhost:8055`.

## Usage

### Scripts

The `js/` directory contains several helper scripts:

-   `wait_for_directus.js`: Waits for the Directus instance to become available.
-   `seed.js`: Seeds the database with initial data (collections, fields, items).
-   `verify_integration.js`: Verifies that the data has been seeded correctly.
-   `check_fields.js`: Checks the fields of a specific collection.
-   `list_policies.js`: Lists the policies in the database.

To run a script, ensure you have the dependencies installed:

```bash
npm install
```

Then run the script using node:

```bash
node js/seed.js
```

## Project Structure

-   `docker-compose.yml`: Docker Compose configuration.
-   `Dockerfile`: Dockerfile for the Directus service.
-   `js/`: Node.js scripts for automation and testing.
-   `css/`: CSS files for the dashboard (if applicable).
-   `index.html`: Main HTML entry point (if applicable).
-   `database/`: (Excluded) Local PostgreSQL data.
-   `uploads/`: (Excluded) Local Directus uploads.
-   `extensions/`: (Excluded) Local Directus extensions.

## License

[MIT](LICENSE)
