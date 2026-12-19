export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return Response.json({
        name: "BMP API",
        status: "online",
        environment: "production"
      });
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json({
        status: "ok",
        database_binding: Boolean(env.DB)
      });
    }

    return Response.json(
      { error: "Endpoint não encontrado." },
      { status: 404 }
    );
  }
};
