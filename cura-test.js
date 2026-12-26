const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const assert = require("assert");

const BASE_URL = "https://katalon-demo-cura.herokuapp.com/";


// ==========================================
// TEST SUITE 1: LOGIN CURA HEALTHCARE
// ==========================================
describe("Test Suite - CURA Login", function () {
  let driver;

  beforeEach(async function () {
    let options = new chrome.Options();
    options.addArguments("--disable-features=PasswordLeakDetection");
    options.addArguments("--guest");

    driver = await new Builder()
      .forBrowser("chrome")
      .setChromeOptions(options)
      .build();

    await driver.get(BASE_URL);
    await driver.findElement(By.id("btn-make-appointment")).click();
  });

  afterEach(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  // Test Case 1: Login Berhasil (Positive)
  it("[Sanity] Login with valid credentials", async function () {
    await driver.wait(until.elementLocated(By.id("txt-username")), 5000);
    await driver.findElement(By.id("txt-username")).sendKeys("John Doe");
    await driver.findElement(By.id("txt-password")).sendKeys("ThisIsNotAPassword");
    await driver.findElement(By.id("btn-login")).click();

    await driver.wait(until.urlContains("#appointment"), 5000);
    let currentUrl = await driver.getCurrentUrl();
    assert.strictEqual(currentUrl, BASE_URL + "#appointment");
  });

  // Test Case 2: Login Gagal (Negative)
  it("[Regression] Login with invalid credentials", async function () {
    await driver.wait(until.elementLocated(By.id("txt-username")), 5000);
    await driver.findElement(By.id("txt-username")).sendKeys("UserSalah");
    await driver.findElement(By.id("txt-password")).sendKeys("PasswordSalah");
    await driver.findElement(By.id("btn-login")).click();

    let errorElement = await driver.wait(
      until.elementLocated(By.className("text-danger")),
      5000
    );
    let errorText = await errorElement.getText();
    assert.ok(errorText.includes("Login failed!"));
  });
});

// ==========================================
// TEST SUITE 2: MAKE APPOINTMENT
// ==========================================
describe("Test Suite - Make Appointment", function () {
  let driver;

  beforeEach(async function () {
    let options = new chrome.Options();
    options.addArguments("--disable-features=PasswordLeakDetection");
    options.addArguments("--guest");

    driver = await new Builder()
      .forBrowser("chrome")
      .setChromeOptions(options)
      .build();

    await driver.get(BASE_URL);
    await driver.findElement(By.id("btn-make-appointment")).click();

    await driver.wait(until.elementLocated(By.id("txt-username")), 5000);
    await driver.findElement(By.id("txt-username")).sendKeys("John Doe");
    await driver.findElement(By.id("txt-password")).sendKeys("ThisIsNotAPassword");
    await driver.findElement(By.id("btn-login")).click();

    await driver.wait(until.elementLocated(By.id("combo_facility")), 5000);
  });

  afterEach(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  // Test Case 3: Buat Janji Temu (E2E / Sanity)
  it("[Sanity] Book an appointment successfully", async function () {
    await driver
      .findElement(By.id("combo_facility"))
      .sendKeys("Seoul CURA Healthcare Center");

    await driver.findElement(By.id("chk_hospotal_readmission")).click();
    await driver.findElement(By.id("radio_program_medicaid")).click();
    await driver.findElement(By.id("txt_visit_date")).sendKeys("25/12/2026");
    await driver
      .findElement(By.id("txt_comment"))
      .sendKeys("Booking checkup kesehatan rutin");

    await driver.findElement(By.id("btn-book-appointment")).click();
    await driver.wait(until.urlContains("appointment.php#summary"), 5000);
    let summaryTitle = await driver.findElement(By.tagName("h2"));
    assert.strictEqual(await summaryTitle.getText(), "Appointment Confirmation");

  });
});
