// tests/routes/auth-flow.test.js
const request = require("supertest");

beforeAll(() => {
  require("../../server"); // start server
});

describe("Auth API - Signup, Login & Logout Flow", () => {
  const baseURL = "http://localhost:8000";

  // unique user each run
  const user = {
    name: "Test Flow User",
    username: "flowuser_" + Date.now(),
    email: "flowuser_" + Date.now() + "@example.com",
    password: "password123",
  };

  let cookies;

  it("should sign up a new user", async () => {
    const res = await request(baseURL)
      .post("/api/auth/signup")
      .send(user);

    console.log("Signup response:", res.body);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body).toHaveProperty("username", user.username);
    expect(res.body).toHaveProperty("email", user.email);

    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("should login with the signed-up user", async () => {
    const res = await request(baseURL)
      .post("/api/auth/login")
      .send({
        emailOrUsername: user.email,
        password: user.password,
      });

    console.log("Login response:", res.body);
    console.log("Login cookies:", res.headers["set-cookie"]);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("success", true);

    cookies = res.headers["set-cookie"];
    expect(cookies).toBeDefined();
  });

  it("should logout and clear cookies", async () => {
    const res = await request(baseURL)
      .post("/api/auth/logout")
      .set("Cookie", cookies) // send login cookies
      .send();

    console.log("Logout response:", res.body);
    console.log("Logout cookies:", res.headers["set-cookie"]);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("success", true);

    // should clear cookies
    const logoutCookies = res.headers["set-cookie"];
    expect(logoutCookies).toBeDefined();
    expect(logoutCookies[0]).toMatch(/Expires=/);
  });
});