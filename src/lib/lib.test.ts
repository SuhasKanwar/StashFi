// Run: npm test  (node's built-in runner, no extra deps)
import assert from "node:assert/strict";
import { test } from "node:test";
import { ContractFunctionRevertedError, UserRejectedRequestError, encodeErrorResult, parseEther } from "viem";
import { stashFiAbi } from "../abi/stashFi.ts";
import { checkAmount } from "./amount.ts";
import { isUserRejection, readableError } from "./errors.ts";
import { formatEth } from "./format.ts";

test("checkAmount validates input in wei", () => {
  assert.deepEqual(checkAmount("", 10n, "x"), { ok: false, error: null });
  assert.equal((checkAmount("0", 10n, "x") as { error: string }).error, "Amount must be greater than 0");
  assert.equal((checkAmount("1e5", 10n, "x") as { error: string }).error, "Enter a valid number");
  assert.equal((checkAmount("0.0000000000000000001", undefined, "x") as { error: string }).error, "Max 18 decimal places");
  assert.equal((checkAmount("2", parseEther("1"), "vault balance") as { error: string }).error, "Exceeds vault balance");
  assert.deepEqual(checkAmount("1", parseEther("1"), "x"), { ok: true, wei: parseEther("1") });
  assert.deepEqual(checkAmount(".5", undefined, "x"), { ok: true, wei: 500000000000000000n });
});

test("readableError maps revert reasons and rejections", () => {
  const data = encodeErrorResult({
    abi: [{ type: "error", name: "Error", inputs: [{ name: "message", type: "string" }] }],
    errorName: "Error",
    args: ["insufficient"],
  });
  const revert = new ContractFunctionRevertedError({ abi: stashFiAbi, functionName: "withdraw", data });
  assert.equal(readableError(revert), "Withdrawal exceeds your vault balance.");

  const rejected = new UserRejectedRequestError(new Error("denied"));
  assert.equal(isUserRejection(rejected), true);
  assert.equal(isUserRejection({ code: 4001 }), true);
  assert.equal(isUserRejection(new Error("boom")), false);
});

test("formatEth truncates without rounding up", () => {
  assert.equal(formatEth(parseEther("1.99999")), "1.9999");
  assert.equal(formatEth(parseEther("1234.5")), "1,234.5");
  assert.equal(formatEth(1n), "<0.0001");
  assert.equal(formatEth(0n), "0");
});
