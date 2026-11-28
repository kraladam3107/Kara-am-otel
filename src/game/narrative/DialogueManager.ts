import { DialogueLine } from '../../types/game';

export class DialogueManager {
  private queue: DialogueLine[] = [];
  private current: DialogueLine | null = null;

  public enqueue(lines: DialogueLine[], interrupt = false): DialogueLine | null {
    if (interrupt) {
      this.queue = [...lines];
      this.current = this.queue.shift() ?? null;
    } else {
      this.queue.push(...lines);
      if (!this.current) {
        this.current = this.queue.shift() ?? null;
      }
    }
    return this.current;
  }

  public advance(): DialogueLine | null {
    this.current = this.queue.shift() ?? null;
    return this.current;
  }

  public clear(): void {
    this.queue = [];
    this.current = null;
  }

  public update(_dt: number): DialogueLine | null {
    if (!this.current && this.queue.length > 0) {
      this.current = this.queue.shift() ?? null;
    }
    return this.current;
  }

  public getCurrent(): DialogueLine | null {
    return this.current;
  }

  public hasPending(): boolean {
    return Boolean(this.current || this.queue.length > 0);
  }
}
