/* -*- Mode: Java; tab-width: 2; indent-tabs-mode: nil; c-basic-offset: 2 -*- */
/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

let openFiles = {}; // { filePath: { name, path, content, isDirty } }
let activeFile = null;
let currentFolder = null;
let editorDirty = false;
let sourceEditor = null;
let SourceEditor = null;
let isSettingEditorText = false;
let untitledCounter = 1;

const Services = Components.utils.import("resource://gre/modules/Services.jsm", {}).Services;

function Startup() {
  console.log("IDE initialized");
  initializeEditor();
  hideEditorArea();
  updateEditorStatus();
  updateCursorPosition();
}

function Shutdown() {
  // Shutdown code here
}

function WindowIsClosing() {
  // Window is closing code here
  return true;
}

function openAbout() {
  try {
    if (Services && Services.prompt && typeof Services.prompt.alert === "function") {
      Services.prompt.alert(window, "About Xude", "Xude IDE v1.0.0.a1\nBuilt from local source.");
      return;
    }
  } catch (e) {
    // fall through to fallback
  }

  try {
    alert("Xude IDE version 1.0.0a1\n");
  } catch (e) {
    // nothing else to do
  }
}

function performEditCommand(command) {
  try {
    const dispatcher = document.commandDispatcher;
    if (!dispatcher || typeof dispatcher.getControllerForCommand !== "function") {
      return;
    }

    const controller = dispatcher.getControllerForCommand(command);
    if (!controller || typeof controller.isCommandEnabled !== "function") {
      return;
    }

    if (!controller.isCommandEnabled(command) || typeof controller.doCommand !== "function") {
      return;
    }

    controller.doCommand(command);
  } catch (e) {
    logToConsole("Edit command failed: " + command);
  }
}

function openFindInEditor() {
  if (!activeFile) {
    logToConsole("Open a file before using Find");
    return;
  }

  if (!sourceEditor) {
    logToConsole("Find is currently available in the advanced editor only");
    return;
  }

  try {
    sourceEditor.focus();
    sourceEditor.codeMirror.execCommand("find");
  } catch (e) {
    logToConsole("Unable to open Find");
  }
}

function openReplaceInEditor() {
  if (!activeFile) {
    logToConsole("Open a file before using Replace");
    return;
  }

  if (!sourceEditor) {
    logToConsole("Replace is currently available in the advanced editor only");
    return;
  }

  try {
    sourceEditor.focus();
    sourceEditor.codeMirror.execCommand("replace");
  } catch (e) {
    logToConsole("Unable to open Replace");
  }
}

function initializeEditor() {
  const fallbackEditor = document.getElementById("editor");
  const host = document.getElementById("editorHost");
  if (!fallbackEditor || !host) {
    return;
  }

  try {
    const loaderModule = Components.utils.import("resource://devtools/shared/Loader.jsm", {});
    if (!loaderModule || typeof loaderModule.require !== "function") {
      throw new Error("DevTools loader is unavailable");
    }

    SourceEditor = loaderModule.require("devtools/client/sourceeditor/editor");
    sourceEditor = new SourceEditor({
      mode: SourceEditor.modes.text,
      value: fallbackEditor.value || "",
      lineNumbers: true,
      autocomplete: true,
      lineWrapping: false,
      extraKeys: {
        "Ctrl-S": () => saveActiveFile(),
        "Cmd-S": () => saveActiveFile(),
        "Ctrl-Shift-S": () => saveActiveFileAs(),
        "Cmd-Shift-S": () => saveActiveFileAs()
      }
    });

    sourceEditor.appendTo(host).then(() => {
      host.style.display = "";
      fallbackEditor.style.display = "none";

      sourceEditor.on("change", () => {
        markEditorDirty();
        updateCursorPosition();
      });
      sourceEditor.on("cursorActivity", updateCursorPosition);
      sourceEditor.focus();
      setTimeout(adjustEditorHeight, 0);
    }, () => {
      sourceEditor = null;
      SourceEditor = null;
      host.style.display = "none";
      fallbackEditor.style.display = "";
      logToConsole("Using basic editor (advanced editor unavailable)");
    });
  } catch (e) {
    sourceEditor = null;
    SourceEditor = null;
    host.style.display = "none";
    fallbackEditor.style.display = "";
    logToConsole("Using basic editor (advanced editor unavailable)");
  }
}

function getEditorText() {
  if (sourceEditor) {
    return sourceEditor.getText();
  }

  const editor = document.getElementById("editor");
  return editor ? editor.value : "";
}

function setEditorText(value) {
  const text = value || "";
  const editor = document.getElementById("editor");

  if (sourceEditor) {
    isSettingEditorText = true;
    sourceEditor.setText(text);
    isSettingEditorText = false;
  }

  if (editor) {
    editor.value = text;
  }
}

function getEditorModeForPath(filePath) {
  if (!SourceEditor) {
    return null;
  }

  const path = (filePath || "").toLowerCase();
  if (/\.(js|jsm|mjs|cjs|json|ts|tsx|jsx)$/.test(path)) {
    return SourceEditor.modes.js;
  }
  if (/\.(css|scss|less)$/.test(path)) {
    return SourceEditor.modes.css;
  }
  if (/\.(html|htm|xhtml|xml|xul|svg)$/.test(path)) {
    return SourceEditor.modes.html;
  }

  return SourceEditor.modes.text;
}

function setEditorModeForPath(filePath) {
  if (!sourceEditor || !SourceEditor) {
    return;
  }

  sourceEditor.setMode(getEditorModeForPath(filePath));
}

function getLanguageNameForPath(filePath) {
  const path = (filePath || "").toLowerCase();
  if (!path) {
    return "No File";
  }

  if (/\.(js|jsm|mjs|cjs|json|ts|tsx|jsx)$/.test(path)) return "JavaScript";
  if (/\.(css|scss|less)$/.test(path)) return "CSS";
  if (/\.(html|htm|xhtml|xml|xul|svg)$/.test(path)) return "HTML/XML";
  if (/\.(md|markdown)$/.test(path)) return "Markdown";
  if (/\.(py)$/.test(path)) return "Python";
  if (/\.(cpp|cc|cxx|c|h|hpp)$/.test(path)) return "C/C++";
  if (/\.(rs)$/.test(path)) return "Rust";

  return "Plain Text";
}

function updateEditorStatus() {
  const cursor = document.getElementById("cursor-position");
  const separator = document.getElementById("status-separator");
  const language = document.getElementById("language-indicator");
  const hasActiveFile = !!(activeFile && openFiles[activeFile]);

  if (language) {
    language.setAttribute("value", getLanguageNameForPath(hasActiveFile ? activeFile : ""));
  }

  if (cursor) {
    cursor.hidden = !hasActiveFile;
  }

  if (separator) {
    separator.hidden = !hasActiveFile;
  }
}

function markEditorDirty() {
  if (isSettingEditorText) {
    return;
  }

  if (!activeFile) {
    return;
  }

  const file = openFiles[activeFile];
  if (!file) {
    return;
  }

  file.content = getEditorText();
  if (!file.isDirty) {
    file.isDirty = true;
    editorDirty = true;
    updateTabLabel(activeFile);
  }
}

function handleEditorKeyDown(event) {
  if (!event) {
    return;
  }

  if (event.ctrlKey && !event.shiftKey && event.keyCode === 83) {
    event.preventDefault();
    saveActiveFile();
    return;
  }

  if (event.ctrlKey && event.shiftKey && event.keyCode === 83) {
    event.preventDefault();
    saveActiveFileAs();
  }
}

function showEditorArea() {
  const area = document.getElementById("editorArea");
  const pane = document.getElementById("editorPane");
  const splitter = document.querySelector("splitter");
  if (area) {
    area.collapsed = false;
    area.style.display = "";
  }
  if (pane) {
    pane.collapsed = false;
  }
  if (splitter) {
    splitter.collapsed = false;
  }
  // adjust size immediately
  setTimeout(adjustEditorHeight, 0);
}

function hideEditorArea() {
  const area = document.getElementById("editorArea");
  const pane = document.getElementById("editorPane");
  const splitter = document.querySelector("splitter");
  if (area) {
    area.collapsed = true;
    area.style.display = "none";
  }
  if (pane) {
    pane.collapsed = true;
  }
  if (splitter) {
    splitter.collapsed = true;
  }
}

function adjustEditorHeight() {
  const area = document.getElementById("editorArea");
  const editor = document.getElementById("editor");
  const host = document.getElementById("editorHost");
  const tabBar = document.getElementById("tabBar");
  if (!area) return;
  try {
    const areaRect = area.getBoundingClientRect();
    const tabRect = tabBar ? tabBar.getBoundingClientRect() : { height: 0 };
    const targetHeight = Math.max(0, Math.floor(areaRect.height - (tabRect.height || 0) - 6));

    if (host) {
      host.style.height = targetHeight + "px";
    }
    if (editor) {
      editor.style.height = targetHeight + "px";
    }
    if (sourceEditor && typeof sourceEditor.refresh === "function") {
      sourceEditor.refresh();
    }
  } catch (e) {
    // ignore
  }
}

function logToConsole(message) {
  // Console UI removed — show brief status bar messages instead
  const status = document.getElementById("status-text");
  if (status) {
    status.setAttribute("value", message);
    // revert to Ready after a short delay
    setTimeout(() => {
      if (status) status.setAttribute("value", "Ready");
    }, 3000);
  }
}

function openFolder() {
  const nsIFilePicker = Components.interfaces.nsIFilePicker;
  const filePicker = Components.classes["@mozilla.org/filepicker;1"]
    .createInstance(nsIFilePicker);
  
  filePicker.init(window, "Open Folder", nsIFilePicker.modeGetFolder);
  
  const result = filePicker.show();
  if (result === nsIFilePicker.returnOK || result === nsIFilePicker.returnReplace) {
    const folder = filePicker.file;
    currentFolder = folder;
    const folderPath = folder.path;
    logToConsole(`Opened folder: ${folderPath}`);
    populateFileTree(folder);
  }
}

function saveActiveFile() {
  if (!activeFile || !openFiles[activeFile]) {
    logToConsole("No file is open to save");
    return;
  }

  const fileInfo = openFiles[activeFile];
  saveFileToPath(fileInfo.path, getEditorText(), activeFile);
}

function saveActiveFileAs() {
  if (!activeFile || !openFiles[activeFile]) {
    logToConsole("No file is open to save");
    return;
  }

  const nsIFilePicker = Components.interfaces.nsIFilePicker;
  const filePicker = Components.classes["@mozilla.org/filepicker;1"]
    .createInstance(nsIFilePicker);

  filePicker.init(window, "Save File As", nsIFilePicker.modeSave);
  filePicker.defaultString = openFiles[activeFile].name;

  const result = filePicker.show();
  if (result === nsIFilePicker.returnOK || result === nsIFilePicker.returnReplace) {
    const content = getEditorText();
    saveFileToPath(filePicker.file.path, content, activeFile, true);
  }
}

function saveFileToPath(filePath, content, oldTabPath, isSaveAs) {
  try {
    const file = Components.classes["@mozilla.org/file/local;1"]
      .createInstance(Components.interfaces.nsIFile);
    file.initWithPath(filePath);

    const outputStream = Components.classes["@mozilla.org/network/file-output-stream;1"]
      .createInstance(Components.interfaces.nsIFileOutputStream);
    outputStream.init(file, 0x02 | 0x08 | 0x20, 0o644, 0);

    const converter = Components.classes["@mozilla.org/intl/converter-output-stream;1"]
      .createInstance(Components.interfaces.nsIConverterOutputStream);
    converter.init(outputStream, "UTF-8", 0, 0);
    converter.writeString(content);
    converter.close();

    const oldInfo = oldTabPath ? openFiles[oldTabPath] : null;
    if (oldInfo) {
      if (isSaveAs && oldTabPath !== filePath) {
        delete openFiles[oldTabPath];
        openFiles[filePath] = {
          name: file.leafName,
          path: filePath,
          content: content,
          isDirty: false
        };
        activeFile = filePath;
        updateTabPath(oldTabPath, filePath);
      } else {
        oldInfo.content = content;
        oldInfo.path = filePath;
        oldInfo.name = file.leafName;
        oldInfo.isDirty = false;
      }
    }

    editorDirty = false;
    updateTabLabel(filePath);
    logToConsole(`${isSaveAs ? "Saved As" : "Saved"}: ${file.leafName}`);
  } catch (e) {
    logToConsole(`Error saving file: ${e.message}`);
  }
}

function newFile() {
  const id = untitledCounter++;
  const path = `untitled-${id}`;
  const name = `untitled-${id}`;

  openFiles[path] = {
    name: name,
    path: path,
    content: "",
    isDirty: false
  };

  createTab(path);
  switchTab(path);
  setEditorText("");
  editorDirty = false;
  if (sourceEditor && typeof sourceEditor.focus === "function") {
    sourceEditor.focus();
  }
  updateEditorStatus();
}

function quitApp() {
  // If there are unsaved files, confirm before quitting
  const dirtyFiles = Object.keys(openFiles).filter(p => openFiles[p] && openFiles[p].isDirty);
  if (dirtyFiles.length > 0) {
    try {
      const title = "Unsaved Changes";
      const message = `There are ${dirtyFiles.length} unsaved file(s). Quit without saving?`;
      const ok = Services && Services.prompt && Services.prompt.confirm(window, title, message);
      if (!ok) {
        return;
      }
    } catch (e) {
      if (!confirm(`There are ${dirtyFiles.length} unsaved file(s). Quit without saving?`)) {
        return;
      }
    }
  }

  try {
    // Prefer toolkit app-startup quit which allows clean shutdown
    const appStartup = Components.classes["@mozilla.org/toolkit/app-startup;1"]
      .getService(Components.interfaces.nsIAppStartup);
    appStartup.quit(Components.interfaces.nsIAppStartup.eForceQuit);
    return;
  } catch (e) {
    // ignore and fallback
  }

  try {
    // Fallback: try to close the window
    window.close();
  } catch (e) {
    // last resort: nothing we can do
  }
}

function populateFileTree(folder) {
  const root = document.getElementById("fileTreeRoot");
  while (root.firstChild) root.removeChild(root.firstChild);

  const dirNode = createDirNode(folder);
  root.appendChild(dirNode);
  logToConsole(`Opened: ${folder.leafName}`);
}

function createDirNode(folder) {
  const container = document.createElement("vbox");
  container.style.cssText = "display:block; width:100%; margin-left:4px;";

  const header = document.createElement("hbox");
  header.style.cssText = "display:flex; align-items:center; padding:4px; cursor:pointer; width:100%;";

  const twist = document.createElement("label");
  twist.setAttribute("value", "▶");
  twist.style.cssText = "display:inline-block; width: 12px; margin-right:6px;";

  const name = document.createElement("label");
  name.setAttribute("value", folder.leafName + "/");
  name.style.cssText = "display:inline-block; flex:1;";

  header.appendChild(twist);
  header.appendChild(name);
  container.appendChild(header);

  const childrenBox = document.createElement("vbox");
  childrenBox.style.cssText = "display:none; margin-left:12px; width:100%;";
  childrenBox.setAttribute("data-loaded", "false");
  container.appendChild(childrenBox);

  header.addEventListener("click", () => {
    const open = childrenBox.style.display !== "none";
    if (!open) {
      twist.setAttribute("value", "▼");
      childrenBox.style.display = "block";
      if (childrenBox.getAttribute("data-loaded") === "false") {
        loadDirChildren(childrenBox, folder);
      }
    } else {
      twist.setAttribute("value", "▶");
      childrenBox.style.display = "none";
    }
  });

  return container;
}

function loadDirChildren(childrenBox, folder) {
  while (childrenBox.firstChild) childrenBox.removeChild(childrenBox.firstChild);

  try {
    const entries = folder.directoryEntries;
    const items = [];
    while (entries.hasMoreElements()) {
      const entry = entries.getNext().QueryInterface(Components.interfaces.nsIFile);
      items.push(entry);
    }

    items.sort((a, b) => {
      const aIsDir = a.isDirectory();
      const bIsDir = b.isDirectory();
      if (aIsDir !== bIsDir) return bIsDir ? 1 : -1;
      return a.leafName.localeCompare(b.leafName);
    });

    items.forEach(entry => {
      if (entry.isDirectory()) {
        const subNode = createDirNode(entry);
        childrenBox.appendChild(subNode);
      } else {
        const fileRow = document.createElement("hbox");
        fileRow.style.cssText = "display:block; padding:3px 8px; cursor:pointer; width:100%;";
        const fileLabel = document.createElement("label");
        fileLabel.setAttribute("value", entry.leafName);
        fileLabel.style.cssText = "display:inline-block;";
        fileRow.appendChild(fileLabel);
        fileRow.addEventListener("click", () => openFileTab(entry));
        childrenBox.appendChild(fileRow);
      }
    });

    childrenBox.setAttribute("data-loaded", "true");
  } catch (e) {
    logToConsole(`Error reading folder: ${e.message}`);
  }
}

function openFileTab(fileObj) {
  const filePath = fileObj.path;
  
  // If already open, just switch to it
  if (openFiles[filePath]) {
    switchTab(filePath);
    return;
  }
  
  // Read file content
  try {
    const inputStream = Components.classes["@mozilla.org/network/file-input-stream;1"]
      .createInstance(Components.interfaces.nsIFileInputStream);
    inputStream.init(fileObj, 0x01, 0o444, 0);
    
    const converterStream = Components.classes["@mozilla.org/intl/converter-input-stream;1"]
      .createInstance(Components.interfaces.nsIConverterInputStream);
    converterStream.init(inputStream, "UTF-8", 0, 0);
    
    let fileContent = "";
    let str = {};
    while (converterStream.readString(65536, str) !== 0) {
      fileContent += str.value;
    }
    converterStream.close();
    
    // Store file
    openFiles[filePath] = {
      name: fileObj.leafName,
      path: filePath,
      content: fileContent,
      isDirty: false
    };
    
    // Create tab
    createTab(filePath);
    switchTab(filePath);
    logToConsole(`Opened: ${fileObj.leafName}`);
  } catch (e) {
    logToConsole(`Error opening file: ${e.message}`);
  }
}

function createTab(filePath) {
  const tabBar = document.getElementById("tabBar");
  const file = openFiles[filePath];
  
  const tab = document.createElement("hbox");
  tab.setAttribute("id", `tab-${filePath}`);
  tab.setAttribute("data-path", filePath);
  tab.style.cssText = "padding: 8px 12px; background: #e0e0e0; border-right: 1px solid #ccc; cursor: pointer; align-items: center;";
  
  const label = document.createElement("label");
  label.setAttribute("id", `tab-label-${filePath}`);
  label.setAttribute("value", file.name);
  label.style.cssText = "margin-right: 8px;";
  
  const closeBtn = document.createElement("button");
  closeBtn.setAttribute("label", "✕");
  closeBtn.style.cssText = "padding: 0; margin: 0; width: 24px; min-width: 24px; max-width: 24px; height: 24px; min-height: 24px; max-height: 24px;";
  closeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    closeTab(filePath);
  });
  
  tab.appendChild(label);
  tab.appendChild(closeBtn);
  tab.addEventListener("click", () => switchTab(filePath));
  
  tabBar.appendChild(tab);
  // Ensure editor area is visible when a tab exists
  showEditorArea();
}

function updateTabLabel(filePath) {
  const file = openFiles[filePath];
  const label = document.getElementById(`tab-label-${filePath}`);
  if (!file || !label) {
    return;
  }

  label.setAttribute("value", file.name + (file.isDirty ? " *" : ""));
}

function updateTabPath(oldPath, newPath) {
  const tab = document.getElementById(`tab-${oldPath}`);
  const label = document.getElementById(`tab-label-${oldPath}`);
  if (tab) {
    tab.setAttribute("id", `tab-${newPath}`);
    tab.setAttribute("data-path", newPath);
  }
  if (label) {
    label.setAttribute("id", `tab-label-${newPath}`);
  }
}

function switchTab(filePath) {
  showEditorArea();
  
  // Update active tab styling
  document.querySelectorAll("#tabBar > hbox").forEach(tab => {
    if (tab.getAttribute("data-path") === filePath) {
      tab.style.background = "#ffffff";
      tab.style.borderBottom = "2px solid #0078d4";
    } else {
      tab.style.background = "#e0e0e0";
      tab.style.borderBottom = "none";
    }
  });
  
  // Load file content
  activeFile = filePath;
  setEditorModeForPath(filePath);
  setEditorText(openFiles[filePath].content);
  if (sourceEditor) {
    sourceEditor.focus();
  }
  if (openFiles[filePath].isDirty) {
    editorDirty = true;
  }
  updateEditorStatus();
  updateCursorPosition();
}

function closeTab(filePath) {
  const tab = document.getElementById(`tab-${filePath}`);

  // If the file has unsaved changes, confirm before closing
  const info = openFiles[filePath];
  if (info && info.isDirty) {
    try {
      const title = "Unsaved Changes";
      const message = `${info.name} has unsaved changes. Close without saving?`;
      const ok = Services && Services.prompt && Services.prompt.confirm(window, title, message);
      if (!ok) {
        return false;
      }
    } catch (e) {
      // Fallback to a simple confirm dialog if prompt service fails
      if (!confirm(`${info.name} has unsaved changes. Close without saving?`)) {
        return false;
      }
    }
  }

  if (tab) {
    tab.remove();
  }
  delete openFiles[filePath];

  if (activeFile === filePath) {
    const remainingPaths = Object.keys(openFiles);
    if (remainingPaths.length > 0) {
      switchTab(remainingPaths[0]);
    } else {
      activeFile = null;
      setEditorText("");
      editorDirty = false;
      hideEditorArea();
      updateEditorStatus();
    }
  }

  return true;
}

function updateCursorPosition() {
  const cursor = document.getElementById("cursor-position");
  if (!cursor || !activeFile || !openFiles[activeFile]) {
    return;
  }

  if (sourceEditor) {
    const pos = sourceEditor.getCursor();
    cursor.setAttribute("value", `Ln ${pos.line + 1}, Col ${pos.ch + 1}`);
    return;
  }

  const editor = document.getElementById("editor");
  if (editor) {
    const text = editor.value;
    const pos = editor.selectionStart;

    // Count lines up to cursor position
    const textBeforeCursor = text.substring(0, pos);
    const lineNumber = textBeforeCursor.split("\n").length;

    // Get column (position on current line)
    const lastNewline = textBeforeCursor.lastIndexOf("\n");
    const columnNumber = lastNewline === -1 ? pos + 1 : pos - lastNewline;

    cursor.setAttribute("value", `Ln ${lineNumber}, Col ${columnNumber}`);
  }
}