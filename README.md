# Zenkaku ↔ Hankaku Converter

A sleek, lightweight, and modern Google Chrome extension for converting between Japanese full-width (**Zenkaku**) and half-width (**Hankaku**) characters in real time.

Designed with a premium glassmorphic dark interface, the extension provides instant conversions, character counts, and size metrics while running entirely locally in your browser.

## Features

- **Real-time Conversion:** Converts characters instantly as you type.
- **Two-way Swap:** Easily toggle the conversion direction (Zenkaku → Hankaku or Hankaku → Zenkaku) and swap text field contents with a single click.
- **Customizable Filters:** Granular checkboxes to selectively convert:
  - Alphanumeric characters (`Ａ-Ｚ`, `ａ-ｚ`)
  - Numbers (`０-９`)
  - Symbols, brackets, and spaces (`！`, `？`, `　`)
  - Japanese Katakana (accurately maps and handles complex voiced sounds like `ガ` ↔ `ｶﾞ` and `パ` ↔ `ﾊﾟ`)
- **Composition Guard:** Full compatibility with Japanese Input Method Editors (IMEs). The extension waits until you confirm your IME selection before triggering the conversion, preventing input interruptions.
- **Quick Controls:** One-click copying to the clipboard with animated feedback, and a clear button.
- **Privacy & Security:** 100% offline. Requires zero network access or chrome permissions.

## Installation Instructions (Manual Setup)

Since this extension is in development mode, you can install it manually by following these steps:

1. **Download the files:** Clone this repository or download and extract the ZIP archive to a folder on your computer.
2. **Open Extensions Page:** Open Google Chrome and navigate to:
   ```text
   chrome://extensions/
   ```
3. **Enable Developer Mode:** Turn on the **"Developer mode"** toggle switch in the top-right corner of the page.
4. **Load Unpacked:** Click the **"Load unpacked"** button in the top-left corner.
5. **Select Folder:** Select the project root folder (the folder containing `manifest.json`, `popup.html`, etc.).
6. **Pin Extension:** Click the puzzle piece icon (Extensions) in your Chrome toolbar, find **Zenkaku ↔ Hankaku Converter**, and click the pin icon next to it for quick access.

## Project Structure

```text
half-full-width-converter-chrome/
├── manifest.json      # Extension metadata and Manifest V3 config
├── popup.html         # User Interface markup
├── popup.css          # Glassmorphic layout styling
├── popup.js           # Conversion algorithms and DOM event handling
├── generate_icons.js  # Node.js script for generating brand icons
└── icons/             # Generated brand icons (16x16, 48x48, 128x128 PNGs)
```

## License

This project is open-source and available under the MIT License.

## Credits

Developed using AI Agentic Pair Programming in collaboration with **Antigravity**, an AI coding assistant designed by Google DeepMind.
