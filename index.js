const express = require("express");

const app = express();
app.use(express.json());

// ---- YOUR DETAILS (edit these 4 or use env vars below) ----
const FULL_NAME_LOWER = (process.env.FULL_NAME_LOWER || "Kashish Hussain").toLowerCase(); // lowercase, underscores
const DOB_DDMMYYYY    = process.env.DOB_DDMMYYYY || "24062004";                    // ddmmyyyy
const EMAIL           = process.env.EMAIL || "kashish24hussain@gmail.com";
const ROLL_NUMBER     = process.env.ROLL_NUMBER || "22BCI0262";
// -----------------------------------------------------------

function isIntegerLike(v) {
  if (typeof v === "number" && Number.isInteger(v)) return true;
  if (typeof v === "string" && /^-?\d+$/.test(v.trim())) return true;
  return false;
}

function toInt(v) {
  return typeof v === "number" ? v : parseInt(v.trim(), 10);
}

function isSingleAlphabet(v) {
  return typeof v === "string" && /^[a-zA-Z]$/.test(v);
}

function alternatingCapsReverse(lettersArray) {
  // lettersArray: array of letters (any case); output starts Upper, then lower, ...
  const reversed = lettersArray.slice().reverse().join("");
  let flipUpper = true;
  let out = "";
  for (const ch of reversed) {
    out += flipUpper ? ch.toUpperCase() : ch.toLowerCase();
    flipUpper = !flipUpper;
  }
  return out;
}

app.post("/bfhl", (req, res) => {
  try {
    const input = req.body;

    if (!input || !Array.isArray(input.data)) {
      return res.status(400).json({
        is_success: false,
        message: "Invalid input. Expecting JSON: { \"data\": [ ... ] }",
      });
    }

    const data = input.data;

    const even_numbers = [];
    const odd_numbers = [];
    const alphabets = [];            // always UPPERCASE (requirement #7)
    const specials = [];
    const letterStream = [];         // for concatenated_string (requirement #10)
    let sum = 0;

    for (const item of data) {
      if (isIntegerLike(item)) {
        const n = toInt(item);
        sum += n;
        (n % 2 === 0 ? even_numbers : odd_numbers).push(String(item));
      } else if (isSingleAlphabet(String(item))) {
        const s = String(item);
        alphabets.push(s.toUpperCase());
        letterStream.push(s); // original letter (case ignored later by alternatingCaps)
      } else {
        specials.push(String(item));
      }
    }

    const concatenated_string = alternatingCapsReverse(letterStream);

    return res.status(200).json({
      is_success: true,
      user_id: `${FULL_NAME_LOWER}_${DOB_DDMMYYYY}`,
      email: EMAIL,
      roll_number: ROLL_NUMBER,
      even_numbers,
      odd_numbers,
      alphabets,
      special_characters: specials,
      sum,
      concatenated_string,
    });
  } catch (err) {
    return res.status(500).json({ is_success: false, message: err.message });
  }
});

// health check (optional)
app.get("/", (_req, res) => res.status(200).json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Listening on ${PORT}`));
