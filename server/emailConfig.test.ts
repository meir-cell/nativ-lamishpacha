import { afterEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ sendMail: vi.fn().mockResolvedValue({}), createTransport: vi.fn() }));
vi.mock("nodemailer", () => ({ default: { createTransport: mocks.createTransport } }));
import { sendEmail, buildFirstLessonEmail } from "./_core/email";
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });
describe("environment-only email configuration", () => {
  it("does not attempt delivery without configured credentials", async () => {
    vi.stubEnv("SMTP_USER", ""); vi.stubEnv("SMTP_PASS", "");
    await expect(sendEmail({ to: "example@example.test", subject: "test", html: "test" })).resolves.toBe(false);
    expect(mocks.createTransport).not.toHaveBeenCalled();
  });
  it("uses configured credentials and bounded timeouts", async () => {
    vi.stubEnv("SMTP_USER", "sender@example.test"); vi.stubEnv("SMTP_PASS", "test-only-password");
    mocks.createTransport.mockReturnValue({ sendMail: mocks.sendMail });
    await expect(sendEmail({ to: "example@example.test", subject: "test", html: "test" })).resolves.toBe(true);
    expect(mocks.createTransport).toHaveBeenCalledWith(expect.objectContaining({ auth: { user: "sender@example.test", pass: "test-only-password" }, socketTimeout: 20000 }));
  });
  it("points lesson emails to the actual unsubscribe route", () => {
    const email = buildFirstLessonEmail({ fullName: "Test User", lessonTitle: "Test", siteUrl: "https://nativ-mishpacha.co.il", unsubscribeToken: "test-token" });
    expect(email.html).toContain("https://nativ-mishpacha.co.il/nlp/unsubscribe?token=test-token");
  });
});
