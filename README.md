# Pompomkiki

Node.js backend + React helper APIs for:
- generating 4 car views from one base image
- fitting a part image naturally onto each view

## Setup

```bash
npm install
cp .env.example .env
# edit .env and set GEMINI_API_KEY
npm start
```

Server runs at `http://localhost:3001`.

## Endpoints

### `POST /generate-views`
Body:

```json
{ "image": "data:image/png;base64,..." }
```

Returns object with keys:
- `Front 3/4`
- `Rear 3/4`
- `Side Profile`
- `Top Down`

### `POST /fit-part`
Body:

```json
{
  "views": {
    "Front 3/4": "data:image/png;base64,..."
  },
  "part": "data:image/png;base64,..."
}
```

Returns transformed images for each view key.

## React helper

Use `src/api.js`:

```js
import { generateViewsAPI, fitPartAPI } from './api';

const views = await generateViewsAPI(base64Image);
const result = await fitPartAPI(views, partBase64);
```
