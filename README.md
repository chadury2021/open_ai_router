# Chat + File Upload Demo

This is a demo project: a simple chat UI that talks to a backend API (`/execute`, `/status`, `/upload`) and supports
attaching `.txt` and `.pdf` files.

## Getting Started

Clone the repo:

```bash
git clone https://github.com/tymurkra/openai-model-router-ui.git
cd openai-model-router-ui
```

Install dependencies (using pnpm):

```bash
pnpm install
```

Create your `.env` file in the project root:

```bash
echo "API_URL=http://localhost:7878" > .env
```

> Make sure your backend is running on `http://localhost:7878` with `/execute`, `/status/:id`, and `/upload` endpoints.

## Development

Start the Next.js dev server:

```bash
pnpm dev
```

App will be available at [http://localhost:3000](http://localhost:3000).

## Build & Run

Build the project:

```bash
pnpm build
```

Start production server:

```bash
pnpm start
```

## Features

* Chat interface with Markdown rendering
* Streaming “typing dots”
* Attach `.txt` or `.pdf` files (uploads to backend before execution)
* Shows model used + estimated cost for each assistant reply
* `.env` configuration for API base URL

## Notes

* `.env` is ignored by git — configure your API URL locally.
* Tested with Node.js 18+ and pnpm 9+.
