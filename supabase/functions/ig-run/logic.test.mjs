import test from "node:test";
import assert from "node:assert/strict";
import { classify, cleanErr, norm, keywordMatches, isQuestion, shouldPoll, buildDm, buildButtonMessage, singleUrl, isFollowKeyword, buildFollowReply, MAX_ATTEMPTS } from "./logic.ts";

test("classify sorts errors into retry, setup and final", () => {
  const cases = [
    ["An unknown error has occurred. (code 1)", "retry"],
    ["(#2) Service temporarily unavailable (code 2)", "retry"],
    ["Rate limit (code 4)", "retry"],
    ["Rate limit (code 80006)", "retry"],
    ["Invalid OAuth access token. (code 190)", "setup"],
    ["Session expired (code 102)", "setup"],
    ["App is not connected to the business (code 100/2534039)", "setup"],
    ["The account owner has disabled access to instagram direct messages. (code 200/2534041)", "setup"],
    ["Invalid parameter (code 100)", "final"],
    ["(#10) Permission denied (code 10)", "final"],
    ["Only one reply allowed per comment (code 10/2534022)", "final"],
    ["HTTP 503", "retry"],
    ["HTTP 429", "retry"],
    ["HTTP 400", "final"],
    ["error sending request for url (https://graph.facebook.com)", "retry"],
    ["something else entirely", "final"],
  ];
  for (const [msg, want] of cases) assert.equal(classify(msg), want, msg);
});

test("cleanErr removes the access token and caps length", () => {
  const out = cleanErr(new Error("failed https://x?a=1&access_token=SECRET123&b=2"));
  assert.ok(!out.includes("SECRET123"));
  assert.ok(cleanErr("x".repeat(1000)).length <= 400);
});

test("keyword matching ignores case, spaces and punctuation", () => {
  assert.ok(keywordMatches("Ron brown", "RONBROWN"));
  assert.ok(keywordMatches("OHIO STATE!!", "OHIOSTATE"));
  assert.ok(keywordMatches("  hbcu  ", "HBCU"));
  assert.ok(!keywordMatches("send me the link", "HBCU"));
  assert.ok(!keywordMatches("anything", ""));
  assert.equal(norm("A & T"), "at");
});

test("questions are left for a person, not DMed", () => {
  assert.ok(isQuestion("Is Howard a good school?"));
  assert.ok(isQuestion("how do I apply"));
  assert.ok(!isQuestion("HOWARD"));
});

test("shouldPoll checks fresh posts every run and old posts every 30 minutes", () => {
  const now = Date.parse("2026-11-28T12:00:00Z");
  const fresh = { post_id: "a", created_at: "2026-11-27T12:00:00Z" };
  const old = { post_id: "b", created_at: "2026-11-10T12:00:00Z" };
  assert.ok(shouldPoll(fresh, now, new Set(), 15));
  assert.ok(!shouldPoll(old, now, new Set(), 15));
  assert.ok(shouldPoll(old, now, new Set(), 30));
  assert.ok(shouldPoll(old, now, new Set(), 0));
  assert.ok(shouldPoll(old, now, new Set(["b"]), 15), "a post with a comment waiting for a retry is always polled");
  assert.ok(shouldPoll({ post_id: "c" }, now, new Set(), 15), "unknown age is treated as fresh");
});

test("retry limit is five attempts", () => {
  assert.equal(MAX_ATTEMPTS, 5);
});

test("buildDm puts the bonus line under the link and never cuts the link", () => {
  const msg = "Thank you for your interest in Sustainable Scholars, here is your link😊:";
  const link = "https://sustainable-scholars.org/scholarships/program/abc";
  assert.equal(buildDm(msg, link, ""), `${msg} ${link}`);
  assert.equal(buildDm(msg, link, null), `${msg} ${link}`);
  assert.equal(buildDm(msg, link, "P.S. Follow us!"), `${msg} ${link}\n\nP.S. Follow us!`);
  assert.equal(buildDm(msg, link, "x".repeat(2000)), `${msg} ${link}`, "an oversized bonus line is dropped");
});

test("buildButtonMessage makes a button template, or null to fall back to plain text", () => {
  const m = buildButtonMessage("hello", "https://www.instagram.com/sustainable__scholars/", "Follow us");
  assert.equal(m.attachment.payload.template_type, "button");
  assert.equal(m.attachment.payload.text, "hello");
  assert.deepEqual(m.attachment.payload.buttons, [{ type: "web_url", url: "https://www.instagram.com/sustainable__scholars/", title: "Follow us" }]);
  assert.equal(buildButtonMessage("hello", "", "Follow us"), null);
  assert.equal(buildButtonMessage("hello", "https://x.com", ""), null);
  assert.equal(buildButtonMessage("x".repeat(641), "https://x.com", "Follow us"), null);
  assert.equal(buildButtonMessage("hello", "https://x.com", "A very long button title indeed").attachment.payload.buttons[0].title.length, 20);
});

test("singleUrl only accepts a lone URL", () => {
  assert.equal(singleUrl("https://sustainable-scholars.org/scholarship?id=abc"), "https://sustainable-scholars.org/scholarship?id=abc");
  assert.equal(singleUrl("  https://sustainable-scholars.org/x  "), "https://sustainable-scholars.org/x");
  assert.equal(singleUrl("Langston: https://a.org/x Southern: https://a.org/y"), null);
  assert.equal(singleUrl(""), null);
  assert.equal(singleUrl(null), null);
});

test("FOLLOW keyword is recognised only when it is the whole message", () => {
  for (const ok of ["FOLLOW", "follow", "Follow!", " follow us ", "follow me."]) assert.ok(isFollowKeyword(ok), ok);
  for (const no of ["how do I follow the steps?", "I will follow up", "thanks", "", "unfollow"]) assert.ok(!isFollowKeyword(no), no);
  assert.ok(buildFollowReply("https://www.instagram.com/x/").includes("https://www.instagram.com/x/"));
});
