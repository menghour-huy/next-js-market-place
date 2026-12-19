import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import { once } from "node:events";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const userId = "12345678-1234-1234-1234-123456789abc";
const payload = Buffer.from(JSON.stringify({ sub: userId })).toString("base64url");
const validToken = `header.${payload}.signature`;
const forgedToken = `header.${payload}.forged`;
const refreshToken = "test-refresh-token";
const registrations = [];
const logins = [];
const logouts = [];
let api;
let app;
let appUrl;
let appOutput = "";

before(async () => {
  api = http.createServer((request, response) => {
    if (request.method === "POST") {
      let rawBody = "";
      request.on("data", chunk => { rawBody += chunk; });
      request.on("end", () => {
        const body = JSON.parse(rawBody);
        response.setHeader("content-type", "application/json");
        if (request.url === "/api/auth/register") {
          registrations.push(body);
          if (body.email === "duplicate@example.com") {
            response.writeHead(400);
            response.end(JSON.stringify({ errors: ["A user with this email already exists."] }));
          } else {
            response.end(JSON.stringify({ success: true, data: { userId } }));
          }
        } else if (request.url === "/api/auth/login") {
          logins.push(body);
          if (body.emailOrUsername === "fail@example.com") {
            response.writeHead(401);
            response.end(JSON.stringify({ errors: ["Invalid email or password"] }));
          } else {
            response.end(JSON.stringify({
              success: true,
              data: { token: validToken, refreshToken, userId, fullName: "Test User", email: body.emailOrUsername },
            }));
          }
        } else if (request.url === "/api/auth/logout") {
          logouts.push({ body, authorization: request.headers.authorization });
          if (body.refreshToken === "fail-refresh") {
            response.writeHead(503);
            response.end(JSON.stringify({ message: "Service unavailable" }));
          } else {
            response.writeHead(204);
            response.end();
          }
        } else {
          response.writeHead(404);
          response.end();
        }
      });
      return;
    }

    if (
      request.url === `/api/user/${userId}` &&
      request.headers.authorization === `Bearer ${validToken}`
    ) {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({
        success: true,
        data: { id: userId, fullName: "Test User", primaryEmail: "test@example.com" },
      }));
      return;
    }

    response.writeHead(401);
    response.end();
  });
  api.listen(0, "127.0.0.1");
  await once(api, "listening");

  const portReservation = http.createServer();
  portReservation.listen(0, "127.0.0.1");
  await once(portReservation, "listening");
  const appPort = portReservation.address().port;
  await new Promise((resolve, reject) => portReservation.close(error => error ? reject(error) : resolve()));

  appUrl = `http://127.0.0.1:${appPort}`;
  app = spawn(process.execPath, [
    fileURLToPath(import.meta.resolve("next/dist/bin/next")),
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(appPort),
  ], {
    env: { ...process.env, API_BASE_URL: `http://127.0.0.1:${api.address().port}` },
    stdio: ["ignore", "pipe", "pipe"],
  });
  app.stdout.on("data", chunk => { appOutput += chunk; });
  app.stderr.on("data", chunk => { appOutput += chunk; });

  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (app.exitCode !== null) {
      throw new Error(`Test app exited: ${appOutput}`);
    }
    try {
      await fetch(appUrl);
      return;
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  throw new Error(`Test app did not start: ${appOutput}`);
});

after(async () => {
  if (app && app.exitCode === null) {
    const exited = once(app, "exit");
    app.kill();
    await exited;
  }
  if (api) {
    await new Promise((resolve, reject) => api.close(error => error ? reject(error) : resolve()));
  }
});

async function accountResponse(token) {
  const headers = token ? { cookie: `marketplace_access_token=${token}` } : {};
  const response = await fetch(`${appUrl}/account`, { headers, redirect: "manual" });
  return { location: response.headers.get("location") ?? "", body: await response.text() };
}

async function submitForm(path, values, cookie) {
  const headers = cookie ? { cookie } : {};
  const page = await fetch(`${appUrl}${path}`, { headers });
  const html = await page.text();
  const form = new FormData();
  const actionInputs = [...html.matchAll(/<input type="hidden" name="(\$ACTION_[^"]+)"(?: value="([^"]*)")?\/>/g)];
  assert.ok(actionInputs.length, `No server action found on ${path}`);
  for (const [, name, value = ""] of actionInputs) {
    form.set(name, value.replaceAll("&quot;", '"').replaceAll("&amp;", "&"));
  }
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return fetch(`${appUrl}${path}`, { method: "POST", headers, body: form, redirect: "manual" });
}

test("the public home page offers sign in", async () => {
  const response = await fetch(appUrl);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Sign in/);
});

test("a token accepted by the API displays the account", async () => {
  const { body } = await accountResponse(validToken);
  assert.match(body, /Signed in as /);
  assert.match(body, /Test User/);
});

for (const [label, token] of [
  ["missing", undefined],
  ["malformed", "bad-token"],
  ["forged", forgedToken],
]) {
  test(`a ${label} token cannot access the account`, async () => {
    const { location, body } = await accountResponse(token);
    assert.doesNotMatch(body, /Signed in as /);
    assert.ok(`${location}${body}`.includes("/login?next=account"));
  });
}

test("registration creates an account and signs in with both tokens", async () => {
  const response = await submitForm("/register", {
    fullName: " Test User ",
    username: "testuser",
    email: "test@example.com",
    password: "Testpass123",
    confirmPassword: "Testpass123",
    next: "account",
  });
  assert.deepEqual(registrations.at(-1), {
    fullName: "Test User",
    username: "testuser",
    email: "test@example.com",
    password: "Testpass123",
  });
  assert.deepEqual(logins.at(-1), { emailOrUsername: "test@example.com", password: "Testpass123" });
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "/account");
  const cookies = response.headers.getSetCookie();
  assert.ok(cookies.some(cookie => cookie.startsWith("marketplace_access_token=") && /httponly/i.test(cookie)));
  assert.ok(cookies.some(cookie => cookie.startsWith("marketplace_refresh_token=") && /httponly/i.test(cookie)));
});

test("registration rejects mismatched passwords without calling the API", async () => {
  const count = registrations.length;
  const response = await submitForm("/register", {
    fullName: "Test User",
    username: "testuser",
    email: "test@example.com",
    password: "Testpass123",
    confirmPassword: "Different123",
  });
  assert.match(await response.text(), /passwords do not match/i);
  assert.equal(registrations.length, count);
});

test("registration displays API errors without signing in", async () => {
  const count = logins.length;
  const response = await submitForm("/register", {
    fullName: "Test User",
    username: "testuser",
    email: "duplicate@example.com",
    password: "Testpass123",
    confirmPassword: "Testpass123",
  });
  assert.match(await response.text(), /A user with this email already exists/);
  assert.equal(logins.length, count);
});

test("failed automatic sign-in does not invite the user to register again", async () => {
  const response = await submitForm("/register", {
    fullName: "Test User",
    username: "testuser",
    email: "fail@example.com",
    password: "Testpass123",
    confirmPassword: "Testpass123",
  });
  const body = await response.text();
  assert.match(body, /account was created, but automatic sign-in failed/i);
  assert.match(body, /Go to sign in/);
});

test("login supports usernames and logout revokes both tokens", async () => {
  const login = await submitForm("/login", { identifier: "testuser", password: "Testpass123" });
  assert.deepEqual(logins.at(-1), { emailOrUsername: "testuser", password: "Testpass123" });
  assert.equal(login.status, 303);
  const cookie = login.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
  const logout = await submitForm("/account", {}, cookie);
  assert.deepEqual(logouts.at(-1), {
    body: { refreshToken },
    authorization: `Bearer ${validToken}`,
  });
  assert.equal(logout.status, 303);
  assert.equal(logout.headers.get("location"), "/");
  const cleared = logout.headers.getSetCookie();
  assert.ok(cleared.some(value => value.startsWith("marketplace_access_token=;")));
  assert.ok(cleared.some(value => value.startsWith("marketplace_refresh_token=;")));
});

test("logout retains the session when token revocation fails", async () => {
  const cookie = `marketplace_access_token=${validToken}; marketplace_refresh_token=fail-refresh`;
  const response = await submitForm("/account", {}, cookie);
  assert.match(await response.text(), /Could not log out: Service unavailable/);
  assert.equal(response.headers.getSetCookie().length, 0);
});
