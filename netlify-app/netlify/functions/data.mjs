import { URL } from 'url';
import fs from 'fs/promises';

// The handler is now a default export and receives a web standard Request object.
export default async (request, context) => {
  // 1. To get query parameters, we parse the request's URL.
  const url = new URL(request.url);
  const query = url.searchParams.get('q');

  // If 'q' parameter is missing, return a standard Response object.
  if (!query) {
    return new Response(
      JSON.stringify({ error: "Missing query parameter 'q'" }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }

  // Security check remains the same.
  if (!/^[a-zA-Z0-9_-]+$/.test(query)) {
    return new Response(
      JSON.stringify({ error: "Invalid query parameter format." }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }

  try {
    // The logic for finding the file path remains the same.
    const filePath = new URL(`../../data/${query}.json`, import.meta.url);
    const fileContent = await fs.readFile(filePath, 'utf-8');

    // 2. Return a standard Response object with the file content.
    return new Response(fileContent, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    if (error.code === 'ENOENT') {
      return new Response(
        JSON.stringify({ error: `Data for '${query}' not found.` }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    } else {
      return new Response(
        JSON.stringify({ error: "Internal Server Error" }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
  }
};