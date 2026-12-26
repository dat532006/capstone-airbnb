// Mở app ở một cổng còn trống. Dùng được cho cả app thật và app nhỏ trong test.
export const startServer = async (app) => {
  const server = await new Promise((resolve, reject) => {
    const instance = app.listen(0, "127.0.0.1", (err) => (err ? reject(err) : resolve(instance)));
  });
  return {
    baseUrl: `http://127.0.0.1:${server.address().port}`,
    stop: () =>
      new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      }),
  };
};

export const createClient =
  (baseUrl) =>
  async (method, path, { body, form, token } = {}) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { token }),
      },
      body: form ?? (typeof body === "string" ? body : JSON.stringify(body)),
    });
    return { status: res.status, headers: res.headers, body: await res.json() };
  };
