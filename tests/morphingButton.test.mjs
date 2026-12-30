import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function read(path) {
  return readFileSync(path, "utf8");
}

test("tombol booking memakai morphing loading button dengan status yang jelas", () => {
  const button = read("src/components/shared/MorphingButton.jsx");
  for (const state of ['state = "idle"', '"loading"', '"success"']) {
    assert.equal(button.includes(state), true, `MorphingButton harus mendukung ${state}`);
  }
  assert.match(button, /aria-busy=\{isLoading\}/);
  assert.match(button, /role="status"/);
  assert.match(button, /aria-live="polite"/);
  assert.match(button, /animate-spin/);
  assert.match(button, /motion-reduce:transition-none/);
  assert.match(button, /motion-reduce:animate-none/);
  assert.match(button, /transition-\[width/);
  assert.match(button, /disabled=\{disabled \|\| isActive\}/);

  const bookingForm = read("src/features/booking/BookingForm.jsx");
  assert.match(bookingForm, /import MorphingButton from "@\/components\/shared\/MorphingButton"/);
  assert.match(bookingForm, /<MorphingButton/);
  assert.match(bookingForm, /state=\{submitState\}/);
  assert.match(bookingForm, /setSubmitState\("loading"\)/);
  assert.match(bookingForm, /setSubmitState\("success"\)/);
  assert.match(bookingForm, /setSubmitState\("idle"\)/);
  assert.equal(bookingForm.includes("Mengirim..."), false);

  for (const file of ["HeroBookingForm", "ContactBookingForm"]) {
    const form = read(`src/features/booking/${file}.jsx`);
    assert.match(form, /import MorphingButton from "@\/components\/shared\/MorphingButton"/);
    assert.match(form, /<MorphingButton/);
    assert.match(form, /state=\{submitState\}/);
    assert.match(form, /setSubmitState\("loading"\)/);
    assert.match(form, /prefersReducedMotion\(\)/);
  }

  const motion = read("src/lib/utils/motion.js");
  assert.match(motion, /prefers-reduced-motion: reduce/);
});
