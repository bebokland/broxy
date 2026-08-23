# @bebokland/broxy

A very simple and tiny reverse proxy that's useful for local development.

## Why?

I just needed a simple tool that would spin up a proxy server and redirect traffic to whenever I needed.
This tool just does this, there's no extra features.

## How?

Just run `npm run start -- run ...`.
Example: `npm start -- run my-awesome-website:80=localhost:3000 secret-project:1234=localhost:3000`
