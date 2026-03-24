# PDF Merger - Chrome Extension

A fast, privacy-focused Chrome Extension that allows you to easily combine multiple PDF files directly in your browser. This tool handles encrypted (password-protected) PDFs, supports drag-and-drop, and processes everything locally on your machine—no files are uploaded to the cloud!

## Features

*   📦 **Drag & Drop**: Easily add multiple PDF files at once.
*   🔐 **Password Support**: Decrypt and merge password-protected PDFs.
*   💾 **Local Processing**: Powered by [pdf-lib](https://pdf-lib.js.org/), everything happens securely in your browser so your data stays private.
*   📂 **Save Destination**: Native file picker prompts you to choose where you'd like to save the combined PDF.

## How to Install (Developer Mode)

To use this extension from the source code, you can easily load it into your browser using Chrome's Developer Mode.

1. **Download the code**: 
   * Clone this repository using `git clone https://github.com/wishaldubey/PDF-Merger.git` 
   * OR download the ZIP file from GitHub and extract it to a folder on your computer.
2. **Open Extensions Page**: Open Google Chrome and type `chrome://extensions/` in your address bar, then hit Enter.
3. **Enable Developer Mode**: Toggle the **"Developer mode"** switch located in the top right corner of the page.
4. **Load the Extension**: Click on the **"Load unpacked"** button that appears in the top left.
5. **Select the Folder**: Navigate to the folder where you extracted or cloned this project (the folder containing the `manifest.json` file) and choose it.

*The PDF Merger extension icon should now appear in your browser toolbar!* 

## Technologies Used

*   HTML, CSS, JavaScript (Vanilla)
*   [pdf-lib](https://pdf-lib.js.org/) for PDF modification and generation
*   Chrome Extensions API (Manifest V3)
*   File System Access API (`window.showSaveFilePicker`)

