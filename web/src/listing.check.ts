// npm test: node runs this file directly (type stripping).
import assert from "node:assert/strict"
import { toRow } from "./listing.ts"

const f = new FormData()
for (const [k, v] of Object.entries({ employer: " ครัวริมโขง ", subdistrict: "เวียง", jobTitle: "เสิร์ฟ", jobType: "daily", wage: "400", wageUnit: "day", headcount: "2", detail: "x", phone: "0812345678", consent: "yes", lang: "th" })) f.set(k, v)
f.append("docs", "thaiId")
f.append("docs", "pinkCard")

const row = toRow(f)!
assert.equal(row.employer, "ครัวริมโขง")
assert.equal(row.job_title, "เสิร์ฟ")
assert.equal(row.headcount, 2)
assert.deepEqual(row.docs, ["thaiId", "pinkCard"])
assert.equal(row.hours, null)
assert.equal(row.consent, true)

f.set("website", "spam")
assert.equal(toRow(f), null)
console.log("listing ok")
