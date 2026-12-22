export interface Chezmoi {
  attached(...args: string[]): boolean;
  captured(...args: string[]): string | undefined;
}

export interface Terminal {
  isInteractive(): boolean;
  ask(question: string): Promise<string>;
  say(text: string): void;
}

const CONFIRMATION = /^(y|yes)?$/i;

export async function sync(
  chezmoi: Chezmoi,
  terminal: Terminal,
): Promise<boolean> {
  if (!chezmoi.attached("update", "--apply=false")) return false;

  const pending = chezmoi.captured("status");
  if (pending === undefined) return false;
  if (!pending.trim()) {
    terminal.say("Nothing to apply.");
    return true;
  }

  if (!chezmoi.attached("diff")) return false;
  if (!terminal.isInteractive()) {
    terminal.say("Not applied: confirming needs an interactive terminal.");
    return false;
  }
  if (!CONFIRMATION.test(await terminal.ask("Apply these changes? (Y/n) "))) {
    terminal.say("Not applied.");
    return true;
  }
  return chezmoi.attached("apply");
}
