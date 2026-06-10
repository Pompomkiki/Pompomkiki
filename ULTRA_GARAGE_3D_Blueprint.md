# ULTRA GARAGE 3D - Production Blueprint

## Stack

- Frontend: React + Vite
- Backend: Next.js API Routes
- AI Analysis: Gemini 2.5 Flash
- Prompt Engineering: Claude Sonnet
- Image Generation: OpenAI gpt-image-1 or Flux Pro

## Project Structure

```text
/frontend
  /src
    App.jsx
    components/
    pages/
/backend
  /api
    analyze-car.js
    generate-prompt.js
    render-image.js
```

## Environment Variables

```env
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...
GEMINI_API_KEY=...
REPLICATE_API_TOKEN=...
```

## Flow

1. Upload car image.
2. Gemini identifies vehicle.
3. Claude builds automotive-grade prompts.
4. OpenAI Image or Flux renders 4 views.
5. User selects anchor point.
6. Inpainting/edit request generated.
7. Final renders exported.

## Example API Route (`render-image`)

### Request

```http
POST /api/render-image
Content-Type: application/json
```

```json
{
  "prompt": "..."
}
```

### OpenAI Image Generation

```js
const result = await openai.images.generate({
  model: "gpt-image-1",
  prompt,
  size: "1536x1024",
});
```

Return image data to the frontend.
