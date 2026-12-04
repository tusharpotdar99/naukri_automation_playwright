import { test, expect } from "@playwright/test";
import { TIMEOUT } from "node:dns";
import { waitForDebugger } from "node:inspector";


test("Resume Profile Summary Test", async ({ page }) => {

    await page.goto("https://www.naukri.com/nlogin/login");

    await page.locator("//input[@id='usernameField']").fill("tusharpotdar99@gmail.com");
    await page.locator("//input[@id='passwordField']").fill("TushN@1999");
    await page.locator("//button[normalize-space()='Login']").click();
    await page.waitForLoadState("load");

    await page.locator("//a[normalize-space()='View profile']").click();

    await page.getByRole("listitem").getByRole("button", { name: "Profile summary" }).click();

    const editSummaryBtn = page.getByRole("button", { name: "Edit profile summary" });
    await expect(editSummaryBtn).toBeVisible();
    await editSummaryBtn.click();

    const profileSummaryTextArea = await page.locator("//textarea[@id='profileSummaryTxt']")

    const profileSummary = await profileSummaryTextArea.inputValue();

    console.log(profileSummary);

    await page.locator("//button[normalize-space()='Save']").click()


})


