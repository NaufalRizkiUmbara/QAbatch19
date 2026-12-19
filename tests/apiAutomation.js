const { expect } = require("chai");
const Ajv = require("ajv");
const ajv = new Ajv();

const BASE_URL = "https://belajar-bareng.onrender.com";

describe("API Automation - Belajar Bareng", function () {
    // Meningkatkan batas timeout karena server render kadang butuh waktu bangun
    this.timeout(15000);

    let authToken = "";

    // 1. POST Login (Simpan token)
    it("POST Login - should login successfully and save token", async function () {
        const response = await fetch(`${BASE_URL}/api/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                username: "belajarbareng",
                password: "belajarbareng",
            }),
        });

        const data = await response.json();

        // Assert 1: Status code 200
        expect(response.status).to.equal(200);

        // Assert 2: Response body (JSON Schema & properti token)
        const schema = {
            type: "object",
            properties: {
                status: { type: "number" },
                token: { type: "string" },
                role: { type: "string" },
                message: { type: "string" },
            },
            required: ["status", "token", "role", "message"],
        };
        const validate = ajv.compile(schema);
        expect(validate(data), JSON.stringify(validate.errors)).to.be.true;
        expect(data.message).to.equal("Login successful");

        // Simpan token ke variabel untuk dipakai di request selanjutnya
        authToken = data.token;
    });

    // 2. GET Users (Pakai token dari Login)
    it("GET Users - should fetch list of users using saved token", async function () {
        const response = await fetch(`${BASE_URL}/api/users`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${authToken}`,
            },
        });

        const data = await response.json();

        // Assert 1: Status code 200
        expect(response.status).to.equal(200);

        // Assert 2: Response body tidak kosong & bertipe object/array
        expect(data).to.be.an("object").and.not.be.empty;
    });

    // 3a. POST Add User (Positive Case)
    it("POST Add User (Positive) - should create a new user successfully", async function () {
        // Pakai timestamp agar username selalu unik tiap kali di-run
        const uniqueUsername = `user_${Date.now()}`;

        const response = await fetch(`${BASE_URL}/api/add-user`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify({
                username: uniqueUsername,
                age: 25,
            }),
        });

        const data = await response.json();

        // Assert 1: Status code 201 (atau 200 sesuai respons API)
        expect(response.status).to.be.oneOf([200, 201]);

        // Assert 2: Response body mengandung pesan atau data sukses
        expect(data).to.be.an("object").and.not.be.empty;
    });

    // 3b. POST Add User (Negative Case - tanpa username/data kosong)
    it("POST Add User (Negative) - should return error when required data is missing", async function () {
        const response = await fetch(`${BASE_URL}/api/add-user`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify({
                // Sengaja dikosongkan / tidak lengkap
            }),
        });

        const data = await response.json();

        // Assert 1: Status code error client (400 / 422)
        expect(response.status).to.be.oneOf([400, 422]);

        // Assert 2: Response body mengandung pesan error
        expect(data).to.have.property("error");
    });
});