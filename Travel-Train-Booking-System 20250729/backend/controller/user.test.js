const request = require("supertest");
const app = require("../index.js");
const Util = require("../util");
const db = require("../db");

const username = process.env.UNIT_TEST_USERNAME;
describe("Api Routes", () => {
  let adminUser;
  let testUser;
  let lineInfo;
  let line_id;
  let line_name = "unit line name-01";
  beforeAll(async () => {
    await db.UserModel.deleteMany({ username: { $in: [username, username + "-1"] } });
    await db.LineModel.create({ name: line_name, price: 100, from: "from", to: "to", time: "12:00", limit: 10 });

    adminUser = await db.UserModel.findOne({ role: 1 });
    testUser = await db.UserModel.findOne({ role: 2 });
    lineInfo = await db.LineModel.findOne({}); 
    line_id = lineInfo.id;
  });

  afterAll(async () => {
    await db.UserModel.deleteMany({ username: { $in: [username, username + "-1"] } });
    await db.LineModel.deleteMany({ name: line_name });
  });

  describe("/api/user/register", () => {
    it("should return register success", async () => {
      const response = await request(app).post("/api/user/register").send({ username, password: "testPassword", email: "test@example.com" });
      expect(response.statusCode).toBe(200);
      expect(response.body).toHaveProperty("message", "success");
    });

    it("should return an error for missing username", async () => {
      const response = await request(app).post("/api/user/register").send({ password: "testPassword", email: "test@example.com" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("username and password are required");
    });

    it("should return an error for missing password", async () => {
      const response = await request(app).post("/api/user/register").send({ username: "testUser", email: "test@example.com" });
      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("username and password are required");
    });

    it("should return an error for invalid email", async () => {
      const response = await request(app).post("/api/user/register").send({ username: "testUser", password: "testPassword", email: "invalidEmail" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("email is invalid");
    });

    it("should return an error for existing username", async () => {
      const response = await request(app).post("/api/user/register").send({ username: username, password: username, email: "test@example.com" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("username is already exist");
    });

    it("should return an error for existing email", async () => {
      const response = await request(app)
        .post("/api/user/register")
        .send({ username: username + "-1", password: username, email: "test@admin.com" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("email is already exist");
    });
  });

  describe("/api/user/login", () => {
    it("should return a token for valid credentials", async () => {
      const response = await request(app).post("/api/user/login").send({ username: "test", password: "test" });
      expect(response.statusCode).toBe(200);
      expect(response.body).toHaveProperty("token");
    });

    it("should return an error for invalid username", async () => {
      const response = await request(app).post("/api/user/login").send({ username: "test1", password: "validPassword" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("username or password is wrong");
    });

    it("should return an error for invalid password", async () => {
      const response = await request(app).post("/api/user/login").send({ username: "test", password: "invalidPassword" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("username or password is wrong");
    });

    it("should return an error for missing username", async () => {
      const response = await request(app).post("/api/user/login").send({});

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("username is required");
    });

    it("should return an error for missing password", async () => {
      const response = await request(app).post("/api/user/login").send({ username: "validUser" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("password is required");
    });
  });

  describe("POST /api/line/", () => {
    it("should return an error for unauthenticated ", async () => {
      const response = await request(app).post("/api/line/");

      expect(response.statusCode).toBe(401);
      expect(response.body.message).toBe("User is not login");
    });

    it("should return an error for missing name", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).post("/api/line/").set("token", `${token}`).send({});

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("name is required");
    });
    it("should return an error for missing price", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).post("/api/line/").set("token", `${token}`).send({ name: "unit line" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("price is required");
    });
    it("should return an error for missing to", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).post("/api/line/").set("token", `${token}`).send({ name: "unit line", price: 100 });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("to is required");
    });
    it("should return an error for missing from", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).post("/api/line/").set("token", `${token}`).send({ name: "unit line", price: 100, to: "unit start" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("from is required");
    });
    it("should return an error for missing time", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).post("/api/line/").set("token", `${token}`).send({ name: "unit line", price: 100, to: "unit start", from: "unit end" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("time is required");
    });
    it("should return an error for missing limit", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).post("/api/line/").set("token", `${token}`).send({ name: "unit line", price: 100, to: "unit start", from: "unit end", time: "10:10" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("limit is required");
    });
    it("should return an error for existing name", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app)
        .post("/api/line/")
        .set("token", `${token}`)
        .send({ name: "line name", price: 100, to: "unit start", from: "unit end", time: "10:10", limit: 20 });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("line name is exist");
    });
  });

  describe("PUT /api/line/:line_id", () => {
    it("should return an error for missing name", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).put(`/api/line/${line_id}`).set("token", `${token}`).send({});

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("name is required");
    });
    it("should return an error for missing price", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).put(`/api/line/${line_id}`).set("token", `${token}`).send({ name: "unit line" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("price is required");
    });
    it("should return an error for missing to", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).put(`/api/line/${line_id}`).set("token", `${token}`).send({ name: "unit line", price: 100 });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("to is required");
    });
    it("should return an error for missing from", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).put(`/api/line/${line_id}`).set("token", `${token}`).send({ name: "unit line", price: 100, to: "unit start" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("from is required");
    });
    it("should return an error for missing time", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app).put(`/api/line/${line_id}`).set("token", `${token}`).send({ name: "unit line", price: 100, to: "unit start", from: "unit end" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("time is required");
    });
    it("should return an error for missing limit", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app)
        .put(`/api/line/${line_id}`)
        .set("token", `${token}`)
        .send({ name: "unit line", price: 100, to: "unit start", from: "unit end", time: "10:10" });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("limit is required");
    });
    it("should return an error for existing name", async () => {
      const token = Util.generateToken(adminUser);
      const response = await request(app)
        .put(`/api/line/${line_id}`)
        .set("token", `${token}`)
        .send({ name: line_name, price: 100, to: "unit start", from: "unit end", time: "10:10", limit: 20 });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("line name is exist");
    });
  });

  describe("DELETE /api/line/:line_id", () => {
    it("should return an error for missing id", async () => {
      const token = Util.generateToken(adminUser);
      const line_id = "186b91813283b5856c5da71q";
      const response = await request(app).delete(`/api/line/${line_id}`).set("token", `${token}`);

      expect(response.statusCode).toBe(400);
      expect(response.body).toHaveProperty("message", "id is invalid");
    });
  });
  describe("GET /api/line/:line_id", () => {
    it("should return an error for missing id", async () => {
      const token = Util.generateToken(adminUser);
      const line_id = "186b91813283b5856c5da71q";
      const response = await request(app).get(`/api/line/${line_id}`).set("token", `${token}`);

      expect(response.statusCode).toBe(400);
      expect(response.body).toHaveProperty("message", "id is invalid");
    });
    it("should return a line info", async () => {
      const token = Util.generateToken(adminUser);

      const response = await request(app).get(`/api/line/${line_id}`).set("token", `${token}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveProperty("name");
    });
  });
});
