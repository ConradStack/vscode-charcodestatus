import * as vscode from "vscode";
import { unicodeName } from "unicode-name";

let statusBarItem: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext): void {
  statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  context.subscriptions.push(statusBarItem);

  context.subscriptions.push(
    vscode.window.onDidChangeTextEditorSelection(updateStatusBar),
    vscode.window.onDidChangeActiveTextEditor(updateStatusBar)
  );

  updateStatusBar();
}

function updateStatusBar(): void {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    statusBarItem.hide();
    return;
  }

  const document = editor.document;
  const position = editor.selection.active;
  const line = document.lineAt(position.line);

  // Cursor is at or beyond end of line
  if (position.character >= line.text.length) {
    if (
      position.line === document.lineCount - 1 &&
      position.character >= line.text.length
    ) {
      statusBarItem.text = "EOF";
    } else {
      statusBarItem.text = "EOL";
    }
    statusBarItem.show();
    return;
  }

  // Read the character at cursor position, handling surrogate pairs
  const charCode = line.text.codePointAt(position.character);
  if (charCode === undefined) {
    statusBarItem.text = "EOL";
    statusBarItem.show();
    return;
  }

  // Get the full character (may be 2 UTF-16 code units for supplementary plane)
  const char = String.fromCodePoint(charCode);
  const hex = charCode.toString(16).toUpperCase().padStart(4, "0");
  const name = unicodeName(char) ?? "UNKNOWN";

  statusBarItem.text = `U+${hex} (${charCode}) ${name}`;
  statusBarItem.show();
}

export function deactivate(): void {}
