import assert from "node:assert/strict";
import { ADAPT_OPTIONS, composeAdaptedPrompt as compose } from "../lib/adaptPrompt.ts";

const HEAD =
  "Adapt the reference prompt below into a new image prompt. Keep its structure, level of detail and quality cues. Apply these changes and rewrite any part that conflicts with them:";
const reference = 'A red fox,\n  "golden" light\n\n- 8k';

// the four output shapes, reference kept verbatim
assert.equal(
  compose({ reference: `  ${reference}\n`, subject: "kedi" }),
  `${HEAD}\n- Subject: kedi\n\nReference prompt:\n"""\n${reference}\n"""`,
);
assert.equal(compose({ reference: ` ${reference} ` }), reference);
assert.equal(compose({ subject: "a cat" }), "Create an image with these specifications:\n- Subject: a cat");
assert.equal(compose({}), "");

// line order is fixed, whatever the input order
assert.equal(
  compose({ aspectRatio: "h", palette: "g", atmosphere: "f", light: "e", camera: "d", style: "c", setting: "b", subject: "a" }),
  "Create an image with these specifications:\n- Subject: a\n- Setting: b\n- Style: c\n- Camera: d\n- Lighting: e\n- Atmosphere: f\n- Color palette: g\n- Aspect ratio: h",
);

// empty and whitespace fields are omitted
assert.equal(compose({ reference: "  ", subject: " \n ", setting: "", style: " x " }), "Create an image with these specifications:\n- Style: x");
assert.equal(compose({ reference: " ", subject: " " }), "");

for (const [group, options] of Object.entries(ADAPT_OPTIONS)) {
  assert.ok(options.every((o) => o.label.trim() && o.value.trim()), `${group}: empty label or value`);
  assert.equal(new Set(options.map((o) => o.label)).size, options.length, `${group}: duplicate label`);
  // aspect ratio label and value are intentionally identical
  if (group === "aspectRatio") continue;
  for (const { label, value } of options) {
    const out = compose({ [group]: value });
    for (const other of options) assert.ok(!out.includes(other.label), `${group}: "${label}" output contains "${other.label}"`);
  }
}

console.log("adaptPrompt: all checks passed");
