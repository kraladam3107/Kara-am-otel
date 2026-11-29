import { INITIAL_QUESTS } from '../../data/quests';
import { QuestData } from '../../types/game';

export class QuestManager {
  private quests: QuestData[] = [];
  private currentNight = 1;

  constructor() {
    this.reset(1);
  }

  public reset(night = 1): void {
    this.currentNight = night;
    this.quests = [...INITIAL_QUESTS]
      .sort((a, b) => a.order - b.order)
      .map((q) => {
        const priorNonOptional = q.night < night && !q.optional;
        return {
          ...q,
          active: false,
          completed: priorNonOptional,
          failed: false,
          objectives: q.objectives.map((o) => ({ ...o, completed: priorNonOptional })),
        };
      });
    this.refreshUnlocks(night);
  }

  public loadCompletedObjectives(completedIds: string[], currentNight: number): void {
    this.currentNight = currentNight;
    this.reset(currentNight);
    for (const id of completedIds) {
      this.completeObjective(id, true);
    }
    this.refreshUnlocks(currentNight);
  }

  public refreshUnlocks(currentNight = this.currentNight): void {
    this.currentNight = currentNight;
    const sorted = [...this.quests].sort((a, b) => a.order - b.order);
    const completedQuestIds = new Set(
      sorted.filter((q) => q.completed).map((q) => q.id),
    );
    let activatedNext = false;

    for (let i = 0; i < sorted.length; i++) {
      const q = sorted[i];
      if (q.completed || q.failed || q.night !== this.currentNight) {
        q.active = false;
        continue;
      }
      if (activatedNext) {
        q.active = false;
        continue;
      }
      const prevQuest = i > 0 ? sorted[i - 1] : null;
      const prevCompleted = !prevQuest || prevQuest.completed;
      const prereqsMet = q.prerequisites.every((pid) => completedQuestIds.has(pid));
      if (prevCompleted && prereqsMet) {
        q.active = true;
        activatedNext = true;
      } else {
        q.active = false;
      }
    }
  }

  public isObjectiveUnlocked(objectiveId: string): boolean {
    for (const q of this.quests) {
      const found = q.objectives.find((o) => o.id === objectiveId);
      if (found) {
        return Boolean(q.active && !q.completed && !q.failed);
      }
    }
    return false;
  }

  public isQuestActive(questId: string): boolean {
    const q = this.quests.find((item) => item.id === questId);
    return Boolean(q && q.active && !q.completed && !q.failed);
  }

  public completeObjective(objectiveId: string, silent = false): boolean {
    let changed = false;

    for (let i = 0; i < this.quests.length; i++) {
      const quest = this.quests[i];
      if (!silent) {
        const prevQuest = i > 0 ? this.quests[i - 1] : null;
        if (
          !quest.active ||
          quest.completed ||
          quest.failed ||
          (prevQuest && !prevQuest.completed)
        ) {
          continue;
        }
      }
      for (const obj of quest.objectives) {
        if (obj.id === objectiveId && !obj.completed) {
          obj.completed = true;
          changed = true;
        }
      }
      if (quest.objectives.every((o) => o.completed) && !quest.completed) {
        quest.completed = true;
        quest.active = false;
        changed = true;
      }
    }

    if (changed) {
      this.refreshUnlocks(this.currentNight);
    }
    return changed;
  }

  public failQuest(questId: string): void {
    const q = this.quests.find((item) => item.id === questId);
    if (q && !q.completed) {
      q.failed = true;
      q.active = false;
    }
  }

  public isObjectiveCompleted(objectiveId: string): boolean {
    for (const q of this.quests) {
      const found = q.objectives.find((o) => o.id === objectiveId);
      if (found) return found.completed;
    }
    return false;
  }

  public isQuestCompleted(questId: string): boolean {
    return Boolean(this.quests.find((q) => q.id === questId)?.completed);
  }

  public getCompletedObjectiveIds(): string[] {
    const ids: string[] = [];
    for (const q of this.quests) {
      for (const o of q.objectives) {
        if (o.completed) ids.push(o.id);
      }
    }
    return ids;
  }

  public getAllQuests(): QuestData[] {
    return this.quests.map((q) => ({
      ...q,
      objectives: q.objectives.map((o) => ({ ...o })),
    }));
  }

  public getActiveQuest(): QuestData | null {
    // Prefer primary (non-optional) active quest first
    const primary = this.quests.find((q) => q.active && !q.completed && !q.failed && !q.optional);
    if (primary) return primary;
    return this.quests.find((q) => q.active && !q.completed && !q.failed) ?? null;
  }

  public getActiveQuestsSummary(limit = 3): {
    id: string;
    title: string;
    nextObjective: string;
    optional?: boolean;
  }[] {
    const active = this.quests
      .filter((q) => q.active && !q.completed && !q.failed)
      .sort((a, b) => Number(Boolean(a.optional)) - Number(Boolean(b.optional)) || a.order - b.order);

    return active.slice(0, limit).map((q) => {
      const nextObj = q.objectives.find((o) => !o.completed);
      return {
        id: q.id,
        title: q.title,
        nextObjective: nextObj ? nextObj.text : q.title,
        optional: q.optional,
      };
    });
  }

  public getCurrentObjectiveText(): string {
    const active = this.getActiveQuest();
    if (!active) return 'Gece vardiyası görevleri tamamlandı.';
    const nextObj = active.objectives.find((o) => !o.completed);
    return nextObj ? nextObj.text : active.title;
  }

  public getCompletedCount(): number {
    return this.quests.filter((q) => q.completed).length;
  }

  public getTotalCount(): number {
    return this.quests.length;
  }
}
