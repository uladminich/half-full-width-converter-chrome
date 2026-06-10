// Character Mappings & Conversion Logic

// Full-width Katakana to Half-width Katakana Map
const halfwidthKanaMap = {
  0x30A1: 0xFF67, // ァ -> ｧ
  0x30A3: 0xFF68, // ィ -> ｨ
  0x30A5: 0xFF69, // ゥ -> ｩ
  0x30A7: 0xFF6A, // ェ -> ｪ
  0x30A9: 0xFF6B, // ォ -> ｫ
  0x30e3: 0xff6c, // ャ -> ｬ
  0x30e5: 0xff6d, // ュ -> ｭ
  0x30e7: 0xff6e, // ョ -> ｮ
  0x30c3: 0xff6f, // ッ -> ｯ
  0x30FC: 0xFF70, // ー -> ｰ
  0x30A2: 0xFF71, // ア -> ｱ
  0x30A4: 0xFF72, // イ -> ｲ
  0x30A6: 0xFF73, // ウ -> ｳ
  0x30A8: 0xFF74, // エ -> ｴ
  0x30AA: 0xFF75, // オ -> ｵ
  0x30AB: 0xFF76, // カ -> ｶ
  0x30AD: 0xFF77, // キ -> ｷ
  0x30AF: 0xFF78, // ク -> ｸ
  0x30B1: 0xFF79, // ケ -> ｹ
  0x30B3: 0xFF7A, // コ -> ｺ
  0x30B5: 0xFF7B, // サ -> ｻ
  0x30B7: 0xFF7C, // シ -> ｼ
  0x30B9: 0xFF7D, // ス -> ｽ
  0x30BB: 0xFF7E, // セ -> ｾ
  0x30BD: 0xFF7F, // ソ -> ｿ
  0x30BF: 0xFF80, // タ -> ﾀ
  0x30C1: 0xFF81, // チ -> ﾁ
  0x30C4: 0xFF82, // ツ -> ﾂ
  0x30C6: 0xFF83, // テ -> ﾃ
  0x30C8: 0xFF84, // ト -> ﾄ
  0x30CA: 0xFF85, // ナ -> ﾅ
  0x30CB: 0xFF86, // ニ -> ﾆ
  0x30CC: 0xFF87, // ヌ -> ﾇ
  0x30CD: 0xFF88, // ネ -> ﾈ
  0x30CE: 0xFF89, // ノ -> ﾉ
  0x30CF: 0xFF8A, // ハ -> ﾊ
  0x30D2: 0xFF8B, // ヒ -> ﾋ
  0x30D5: 0xFF8C, // フ -> ﾌ
  0x30D8: 0xFF8D, // ヘ -> ﾍ
  0x30DB: 0xFF8E, // ホ -> ﾎ
  0x30DE: 0xFF8F, // マ -> ﾏ
  0x30DF: 0xFF90, // ミ -> ﾐ
  0x30E0: 0xFF91, // ム -> ﾑ
  0x30E1: 0xFF92, // メ -> ﾒ
  0x30E2: 0xFF93, // モ -> ﾓ
  0x30E4: 0xFF94, // ヤ -> ﾔ
  0x30E6: 0xFF95, // ユ -> ﾕ
  0x30E8: 0xFF96, // ヨ -> ﾖ
  0x30E9: 0xFF97, // ラ -> ﾗ
  0x30EA: 0xFF98, // リ -> ﾘ
  0x30EB: 0xFF99, // ル -> ﾙ
  0x30EC: 0xFF9A, // レ -> ﾚ
  0x30ED: 0xFF9B, // ロ -> ﾛ
  0x30EF: 0xFF9C, // ワ -> ﾜ
  0x30F3: 0xFF9D, // ン -> ﾝ
  0x309B: 0xFF9E, // ゛ -> ﾞ
  0x309C: 0xFF9F, // ゜ -> ﾟ
  0x30F2: 0xFF66, // ヲ -> ｦ
};

// Half-width Katakana to Full-width Katakana Map
const fullwidthKanaMap = {};
for (const key in halfwidthKanaMap) {
  fullwidthKanaMap[halfwidthKanaMap[key]] = parseInt(key, 10);
}

// Convert Full-width (Zenkaku) to Half-width (Hankaku)
function convertToHalfWidth(text, options) {
  const result = [];
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i);

    // 1. Katakana Conversion
    if (options.kana) {
      if (charCode in halfwidthKanaMap) {
        result.push(halfwidthKanaMap[charCode]);
        continue;
      }
      // Voiced Katakana range U+30AB (カ) to U+30C9 (ド)
      if (0x30AB <= charCode && charCode <= 0x30C9) {
        result.push(halfwidthKanaMap[charCode - 1], 0xFF9E);
        continue;
      }
      // Semi-voiced & Voiced Katakana range U+30CF (ハ) to U+30DD (ポ)
      if (0x30CF <= charCode && charCode <= 0x30DD) {
        result.push(
          halfwidthKanaMap[charCode - charCode % 3],
          [0xFF9E, 0xFF9F][charCode % 3 - 1]
        );
        continue;
      }
      // special cases: ヴ -> ｳﾞ
      if (charCode === 0x30F4) {
        result.push(0xFF73, 0xFF9E);
        continue;
      }
    }

    // 2. Alphanumeric & Symbols Conversion
    if (0xFF01 <= charCode && charCode <= 0xFF5E) {
      const isNum = (0xFF10 <= charCode && charCode <= 0xFF19); // ０ - ９
      const isAlpha = (0xFF21 <= charCode && charCode <= 0xFF3A) || (0xFF41 <= charCode && charCode <= 0xFF5A); // Ａ-Ｚ, ａ-ｚ
      const isSym = !isNum && !isAlpha;

      if ((isNum && options.num) || (isAlpha && options.alpha) || (isSym && options.sym)) {
        result.push(charCode - 0xFEE0);
        continue;
      }
    }

    // 3. Space Conversion (Full-width space to standard space)
    if (charCode === 0x3000 && options.sym) {
      result.push(0x0020);
      continue;
    }

    // Push unmodified character
    result.push(charCode);
  }
  return String.fromCharCode.apply(null, result);
}

// Convert Half-width (Hankaku) to Full-width (Zenkaku)
function convertToFullWidth(text, options) {
  const mappedArray = [];
  
  // Pass 1: Map individual half-width characters to full-width characters
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i);

    // 1. Katakana individual characters mapping
    if (options.kana && (charCode in fullwidthKanaMap)) {
      mappedArray.push(fullwidthKanaMap[charCode]);
      continue;
    }

    // 2. Alphanumeric & Symbols mapping
    if (0x0021 <= charCode && charCode <= 0x007E) {
      const isNum = (0x0030 <= charCode && charCode <= 0x0039); // 0-9
      const isAlpha = (0x0041 <= charCode && charCode <= 0x005A) || (0x0061 <= charCode && charCode <= 0x007B - 1); // A-Z, a-z
      const isSym = !isNum && !isAlpha;

      if ((isNum && options.num) || (isAlpha && options.alpha) || (isSym && options.sym)) {
        mappedArray.push(charCode + 0xFEE0);
        continue;
      }
    }

    // 3. Space mapping
    if (charCode === 0x0020 && options.sym) {
      mappedArray.push(0x3000);
      continue;
    }

    mappedArray.push(charCode);
  }

  // Pass 2: Combine characters with Dakuten / Han-Dakuten (NFC combination logic)
  if (options.kana) {
    const combinedArray = [];
    const DAKUTEN = 0x309B;
    const HAN_DAKUTEN = 0x309C;

    for (let i = 0; i < mappedArray.length; i++) {
      const charCode = mappedArray[i];

      switch (true) {
        // Voiced combinations (Katakana: カ -> ガ, etc.)
        case (0x30AB <= charCode && charCode <= 0x30C2 && (charCode % 2 === 1)):
        case (0x30C4 <= charCode && charCode <= 0x30C9 && (charCode % 2 === 0)): {
          const nextChar = mappedArray[i + 1];
          combinedArray.push(charCode + (nextChar === DAKUTEN ? 1 : 0));
          if (combinedArray[combinedArray.length - 1] !== charCode) i++;
          break;
        }
        // Voiced & Semi-voiced combinations (Katakana: ハ -> バ / パ, etc.)
        case (0x30CF <= charCode && charCode <= 0x30DD && (charCode % 3 === 0)): {
          const nextChar = mappedArray[i + 1];
          combinedArray.push(charCode + (nextChar === DAKUTEN ? 1 : nextChar === HAN_DAKUTEN ? 2 : 0));
          if (combinedArray[combinedArray.length - 1] !== charCode) i++;
          break;
        }
        // U -> Vu combinations (ウ -> ヴ)
        case (0x30A6 === charCode): {
          const nextChar = mappedArray[i + 1];
          combinedArray.push(charCode + (nextChar === DAKUTEN ? 78 : 0));
          if (combinedArray[combinedArray.length - 1] !== charCode) i++;
          break;
        }
        default:
          combinedArray.push(charCode);
          break;
      }
    }
    return String.fromCharCode.apply(null, combinedArray);
  }

  return String.fromCharCode.apply(null, mappedArray);
}

// UI Elements & State
let currentDirection = 'zen2han'; // 'zen2han' (Zenkaku to Hankaku) or 'han2zen' (Hankaku to Zenkaku)
let isComposing = false; // Flag to check if Japanese IME composition is active

// DOM Elements
const inputTextArea = document.getElementById('input-textarea');
const outputTextArea = document.getElementById('output-textarea');
const inputTitle = document.getElementById('input-title');
const outputTitle = document.getElementById('output-title');
const labelLeft = document.getElementById('label-left');
const labelRight = document.getElementById('label-right');
const inputCount = document.getElementById('input-count');
const outputCount = document.getElementById('output-count');
const sizeDiff = document.getElementById('size-diff');

// Controls
const swapDirBtn = document.getElementById('swap-dir-btn');
const clearBtn = document.getElementById('clear-btn');
const copyBtn = document.getElementById('copy-btn');
const copyToast = document.getElementById('copy-toast');

// Options Checkboxes
const optAlpha = document.getElementById('opt-alpha');
const optNum = document.getElementById('opt-num');
const optSym = document.getElementById('opt-sym');
const optKana = document.getElementById('opt-kana');

// Retrieve options object
function getOptions() {
  return {
    alpha: optAlpha.checked,
    num: optNum.checked,
    sym: optSym.checked,
    kana: optKana.checked,
  };
}

// Perform Conversion & Update UI
function performConversion() {
  const inputText = inputTextArea.value;
  const options = getOptions();
  let outputText = '';

  if (inputText) {
    if (currentDirection === 'zen2han') {
      outputText = convertToHalfWidth(inputText, options);
    } else {
      outputText = convertToFullWidth(inputText, options);
    }
  }

  outputTextArea.value = outputText;
  updateStats(inputText, outputText);
}

// Update character counts and byte size savings
function updateStats(inputText, outputText) {
  inputCount.textContent = `${inputText.length} char${inputText.length !== 1 ? 's' : ''}`;
  outputCount.textContent = `${outputText.length} char${outputText.length !== 1 ? 's' : ''}`;

  if (!inputText) {
    sizeDiff.textContent = '';
    return;
  }

  const encoder = new TextEncoder();
  const inputBytes = encoder.encode(inputText).length;
  const outputBytes = encoder.encode(outputText).length;

  if (inputBytes > outputBytes) {
    const diff = inputBytes - outputBytes;
    const pct = Math.round((diff / inputBytes) * 100);
    sizeDiff.textContent = `Saved ${diff}B (-${pct}%)`;
    sizeDiff.style.color = 'var(--accent-teal)';
  } else if (inputBytes < outputBytes) {
    const diff = outputBytes - inputBytes;
    sizeDiff.textContent = `+${diff}B size`;
    sizeDiff.style.color = 'var(--accent-green)';
  } else {
    sizeDiff.textContent = 'No size change';
    sizeDiff.style.color = 'var(--text-muted)';
  }
}

// Swap Direction Logic
function swapDirection() {
  const oldInputVal = inputTextArea.value;
  const oldOutputVal = outputTextArea.value;

  if (currentDirection === 'zen2han') {
    currentDirection = 'han2zen';
    // Update labels and classes
    labelLeft.classList.remove('active');
    labelRight.classList.add('active');
    inputTitle.textContent = 'Half-width (Hankaku) Input';
    outputTitle.textContent = 'Full-width (Zenkaku) Output';
  } else {
    currentDirection = 'zen2han';
    // Update labels and classes
    labelLeft.classList.add('active');
    labelRight.classList.remove('active');
    inputTitle.textContent = 'Full-width (Zenkaku) Input';
    outputTitle.textContent = 'Half-width (Hankaku) Output';
  }

  // Swap content
  inputTextArea.value = oldOutputVal;
  // Trigger conversion on new input content
  performConversion();
  inputTextArea.focus();
}

// Event Listeners

// Real-time Conversion + IME composition handling
inputTextArea.addEventListener('compositionstart', () => {
  isComposing = true;
});

inputTextArea.addEventListener('compositionend', () => {
  isComposing = false;
  performConversion();
});

inputTextArea.addEventListener('input', () => {
  if (!isComposing) {
    performConversion();
  }
});

// Options changed listeners
[optAlpha, optNum, optSym, optKana].forEach(checkbox => {
  checkbox.addEventListener('change', performConversion);
});

// Button Controls
swapDirBtn.addEventListener('click', swapDirection);

clearBtn.addEventListener('click', () => {
  inputTextArea.value = '';
  outputTextArea.value = '';
  performConversion();
  inputTextArea.focus();
});

copyBtn.addEventListener('click', () => {
  const outputText = outputTextArea.value;
  if (!outputText) return;

  navigator.clipboard.writeText(outputText).then(() => {
    // Show copy notification toast
    copyToast.classList.add('show');
    setTimeout(() => {
      copyToast.classList.remove('show');
    }, 1500);
  }).catch(err => {
    console.error('Failed to copy text: ', err);
  });
});

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  performConversion();
  inputTextArea.focus();
});

// Export functions for testing if running in Node environment
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    convertToHalfWidth,
    convertToFullWidth,
    halfwidthKanaMap,
    fullwidthKanaMap,
  };
}
