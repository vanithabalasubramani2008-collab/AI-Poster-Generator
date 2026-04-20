# AI Poster Generator (Lumina Posters)

A gorgeous, fast, and lightweight AI poster generator.

## Features
- **AI Image Generation**: Powered by the Pollinations AI text-to-image API.
- **Modern UI**: Enjoy a vibrant dark theme with glassmorphism, dynamic background shapes, and smooth animations.
- **Supabase Integration**: Automatically saves generated posters and loads a community gallery.

## Setup Instructions

Simply open `index.html` in your favorite modern web browser. No complex build tools or Node.js environment required!

### Supabase Table Scheme

To ensure the gallery works, please set up a table in your Supabase project (using the URL and key you provided):

1. **Table Name**: `posters`
2. **Columns**:
   - `id` (int8/uuid, primary key, auto-generated)
   - `prompt` (text)
   - `image_url` (text)
   - `created_at` (timestamp, default now())
3. Disable Row Level Security (RLS) on the table, OR set up an open insert/select policy so your frontend can write and read from it anonymously.
