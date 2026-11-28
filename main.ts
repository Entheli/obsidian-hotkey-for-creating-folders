import { App, Modal, Notice, Plugin, TAbstractFile, TFile, TFolder, setIcon } from 'obsidian';
import { folderPathParts, matchingFolderPaths } from './path-utils.mjs';

const INVALID_PATH = /[\\:*?"<>|]/;
const MAX_VISIBLE_SUGGESTIONS = 8;
let nextModalId = 0;

class CreateFolderModal extends Modal {
  private input!: HTMLInputElement;
  private suggestions!: HTMLElement;
  private status!: HTMLElement;
  private folders: TFolder[] = [];
  private selected = 0;
  private matches: TFolder[] = [];
  private readonly modalId = nextModalId++;
  private readonly descriptionId = `folder-create-description-${this.modalId}`;
  private readonly suggestionListId = `folder-create-suggestions-${this.modalId}`;

  constructor(app: App) {
    super(app);
    this.folders = this.collectFolders(app.vault.getRoot());
  }

  onOpen(): void {
    this.modalEl.addClass('folder-create-modal');
    this.titleEl.setText('Create folder');
    const description = this.contentEl.createDiv({ cls: 'folder-create-description' });
    description.id = this.descriptionId;
    description.setText('Type a path. Use / for nested folders.');
    this.input = this.contentEl.createEl('input', {
      type: 'text',
      placeholder: 'Projects/2026/New folder',
      cls: 'folder-create-input',
    });
    this.input.setAttribute('aria-label', 'Folder path');
    this.input.setAttribute('aria-describedby', this.descriptionId);
    this.input.setAttribute('role', 'combobox');
    this.input.setAttribute('aria-autocomplete', 'list');
    this.input.setAttribute('aria-controls', this.suggestionListId);
    this.input.setAttribute('aria-expanded', 'false');
    this.suggestions = this.contentEl.createDiv({ cls: 'folder-create-suggestions' });
    this.suggestions.id = this.suggestionListId;
    this.suggestions.setAttribute('role', 'listbox');
    this.suggestions.setAttribute('aria-label', 'Folder suggestions');
    this.status = this.contentEl.createDiv({ cls: 'folder-create-status' });
    this.status.setAttribute('role', 'status');
    this.status.setAttribute('aria-live', 'polite');
    this.status.setAttribute('aria-atomic', 'true');
    this.input.addEventListener('input', () => this.renderSuggestions(true));
    this.input.addEventListener('keydown', (event) => this.handleKeydown(event));
    window.setTimeout(() => this.input.focus(), 0);
  }

  private collectFolders(folder: TFolder): TFolder[] {
    return folder.children.reduce<TFolder[]>((all, child) => {
      if (child instanceof TFolder) return all.concat(child, this.collectFolders(child));
      return all;
    }, []);
  }

  private handleKeydown(event: KeyboardEvent): void {
    if (event.isComposing) return;
    if (event.key === 'Escape') { event.preventDefault(); this.close(); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!this.matches.length) return;
      event.preventDefault();
      this.selected = (this.selected + (event.key === 'ArrowDown' ? 1 : -1) + this.matches.length) % this.matches.length;
      this.renderSuggestions();
      return;
    }
    if (event.key === 'Tab') {
      if (this.matches.length) { event.preventDefault(); this.completeSuggestion(this.matches[this.selected]); }
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      void this.createFolders();
    }
  }

  private renderSuggestions(resetSelection = false): void {
    const matchingPaths = new Set(matchingFolderPaths(this.folders.map((folder) => folder.path), this.input.value));
    this.matches = this.folders
      .filter((folder) => matchingPaths.has(folder.path))
      .slice(0, MAX_VISIBLE_SUGGESTIONS);
    if (resetSelection || !this.matches.length) this.selected = 0;
    else this.selected = Math.min(this.selected, this.matches.length - 1);
    this.input.setAttribute('aria-expanded', String(this.matches.length > 0));
    this.suggestions.empty();
    this.matches.forEach((folder, index) => {
      const item = this.suggestions.createDiv({ cls: 'folder-create-suggestion' });
      item.id = `${this.suggestionListId}-option-${index}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(index === this.selected));
      if (index === this.selected) item.addClass('is-selected');
      setIcon(item.createSpan(), 'folder');
      item.createSpan({ text: folder.path });
      item.addEventListener('mousedown', (event) => { event.preventDefault(); this.completeSuggestion(folder); });
    });
    if (this.matches.length) this.input.setAttribute('aria-activedescendant', `${this.suggestionListId}-option-${this.selected}`);
    else this.input.removeAttribute('aria-activedescendant');
    this.status.setText(this.matches.length ? '↑↓ choose · Tab complete · Enter create' : 'Enter create · Esc cancel');
  }

  private completeSuggestion(folder: TFolder): void {
    this.input.value = `${folder.path}/`;
    this.input.dispatchEvent(new Event('input'));
    this.input.focus();
  }

  private async createFolders(): Promise<void> {
    const parts = folderPathParts(this.input.value);
    if (!parts.length) { this.status.setText('Enter a folder path.'); return; }
    if (parts.some((part) => part === '.' || part === '..' || INVALID_PATH.test(part))) {
      this.status.setText('Invalid path. Avoid ., .., and special characters.');
      return;
    }
    let path = '';
    let created = 0;
    try {
      for (const part of parts) {
        path = path ? `${path}/${part}` : part;
        const existing: TAbstractFile | null = this.app.vault.getAbstractFileByPath(path);
        if (existing instanceof TFile) throw new Error(`A file already exists at ${path}`);
        if (!existing) { await this.app.vault.createFolder(path); created++; }
      }
      new Notice(created ? `Created ${created} folder${created === 1 ? '' : 's'}` : 'Folder already exists');
      this.close();
    } catch (error) {
      this.status.setText(error instanceof Error ? error.message : 'Could not create folder.');
    }
  }
}

export default class HotkeyCreateFoldersPlugin extends Plugin {
  async onload(): Promise<void> {
    this.addCommand({
      id: 'create-folder',
      name: 'Create folder',
      callback: () => new CreateFolderModal(this.app).open(),
    });
  }
}
