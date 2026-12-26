import type {
  PetSuggestionActionId,
  SemanticContextKind,
  SemanticInteractionTarget,
} from './petTypes';

export interface EphemeralPointerGaze {
  x: number;
  y: number;
  updatedAt: number;
}

export interface CatContextCallbacks {
  onHoverDwell: (target: SemanticInteractionTarget) => void;
  onHoverLeave: () => void;
  onSemanticClick: (target: SemanticInteractionTarget) => void;
  onVisibleSectionsChange: (visibleSectionIds: string[], primarySectionId: string | null) => void;
  onPointerGazeUpdate: (gaze: EphemeralPointerGaze) => void;
}

const VALID_CONTEXT_KINDS = new Set<SemanticContextKind>([
  'navigation',
  'chapter-card',
  'book-control',
  'photo',
  'video',
  'soundtrack',
  'memory-card',
  'favourite',
  'birthday-corridor',
  'corridor-station',
  'birthday-letter',
  'first-date-map',
  'first-date-stop',
  'peony-floral',
  'secret-chamber',
  'person-archive',
  'story-section',
]);

function normalizeContextKind(raw: string | null | undefined): SemanticContextKind | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase() as SemanticContextKind;
  return VALID_CONTEXT_KINDS.has(trimmed) ? trimmed : null;
}

function isSensitiveFormElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function extractSemanticTarget(
  el: HTMLElement,
  now: number
): SemanticInteractionTarget | null {
  if (isSensitiveFormElement(el)) return null;
  const kind = normalizeContextKind(el.getAttribute('data-pet-context'));
  if (!kind) return null;
  const targetId =
    el.getAttribute('data-pet-target') ||
    el.getAttribute('id') ||
    el.getAttribute('href') ||
    kind;
  const action = el.getAttribute('data-pet-action') || undefined;
  const label =
    el.getAttribute('data-pet-label') ||
    el.getAttribute('aria-label') ||
    undefined;

  let rect: SemanticInteractionTarget['rect'];
  if (typeof el.getBoundingClientRect === 'function') {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      rect = {
        x: Math.round(r.left + r.width * 0.5),
        y: Math.round(r.top + r.height * 0.5),
        width: Math.round(r.width),
        height: Math.round(r.height),
      };
    }
  }

  return {
    contextKind: kind,
    targetId,
    action,
    label,
    rect,
    timestamp: now,
  };
}

/**
 * Local, session-only semantic website context observer for Zara & Ash.
 *
 * Privacy & performance guarantees:
 * - Strictly in-memory session state (never sent to Firebase/network, never writes behavioural history to localStorage).
 * - Never accesses camera, microphone, screenshots, keystrokes, or form input values.
 * - Pointer coordinates are strictly ephemeral (overwritten in place, never logged as trails) and
 *   only inform temporary visual eye/head gaze — NEVER trigger dialogue on move.
 * - Hover reactions require a genuine dwell (default 820ms) on a semantic [data-pet-context] element
 *   and cancel immediately on pointer leave.
 * - Click reactions are purely observational (passive bubbling listener) and never interrupt navigation.
 */
export class CatContextManager {
  private hoverDwellMs: number;
  private targetCooldownMs: number;
  private enabled = true;
  private callbacks: CatContextCallbacks;

  private activeHoverEl: HTMLElement | null = null;
  private hoverTimer: ReturnType<typeof setTimeout> | null = null;
  private lastPointerMoveEmitAt = 0;

  // Ephemeral single-slot gaze ref (never an array/trail)
  private ephemeralGaze: EphemeralPointerGaze = { x: 0, y: 0, updatedAt: 0 };

  // Session-only deduplication & visitation sets
  private targetLastTriggeredAt = new Map<string, number>();
  private visibleSectionRatios = new Map<string, number>();
  private visitedSections = new Set<string>();
  private acceptedSuggestions = new Set<PetSuggestionActionId>();
  private dismissedSuggestions = new Set<PetSuggestionActionId>();

  private observer: IntersectionObserver | null = null;
  private mutationObserver: MutationObserver | null = null;
  private observedElements = new WeakSet<Element>();
  private attached = false;

  constructor(
    callbacks: CatContextCallbacks,
    options?: { hoverDwellMs?: number; targetCooldownMs?: number }
  ) {
    this.callbacks = callbacks;
    this.hoverDwellMs = options?.hoverDwellMs ?? 820;
    this.targetCooldownMs = options?.targetCooldownMs ?? 18_000;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.cancelPendingHover();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getEphemeralGaze(): EphemeralPointerGaze {
    return this.ephemeralGaze;
  }

  public markSectionVisited(sectionKey: string): void {
    if (sectionKey) this.visitedSections.add(sectionKey);
  }

  public getVisitedSections(): string[] {
    return Array.from(this.visitedSections);
  }

  public markSuggestionAccepted(actionId: PetSuggestionActionId): void {
    this.acceptedSuggestions.add(actionId);
  }

  public markSuggestionDismissed(actionId: PetSuggestionActionId): void {
    this.dismissedSuggestions.add(actionId);
  }

  public getAcceptedSuggestions(): PetSuggestionActionId[] {
    return Array.from(this.acceptedSuggestions);
  }

  public getDismissedSuggestions(): PetSuggestionActionId[] {
    return Array.from(this.dismissedSuggestions);
  }

  public isTargetOnCooldown(targetKey: string, now = Date.now()): boolean {
    const last = this.targetLastTriggeredAt.get(targetKey);
    return typeof last === 'number' && now - last < this.targetCooldownMs;
  }

  public recordTargetTriggered(targetKey: string, now = Date.now()): void {
    this.targetLastTriggeredAt.set(targetKey, now);
  }

  /**
   * Testable / direct programmatic entry point for semantic hover dwell evaluation.
   */
  public triggerHoverDwellForTarget(target: SemanticInteractionTarget, now = Date.now()): boolean {
    if (!this.enabled) return false;
    const key = `hover:${target.contextKind}:${target.targetId}`;
    if (this.isTargetOnCooldown(key, now)) return false;
    this.recordTargetTriggered(key, now);
    this.callbacks.onHoverDwell(target);
    return true;
  }

  /**
   * Testable / direct programmatic entry point for semantic click observation.
   */
  public triggerClickForTarget(target: SemanticInteractionTarget, now = Date.now()): boolean {
    if (!this.enabled) return false;
    const key = `click:${target.contextKind}:${target.targetId}`;
    if (this.isTargetOnCooldown(key, now)) return false;
    this.recordTargetTriggered(key, now);
    this.callbacks.onSemanticClick(target);
    return true;
  }

  public attach(): void {
    if (this.attached || typeof window === 'undefined' || typeof document === 'undefined') return;
    this.attached = true;

    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    document.addEventListener('pointerover', this.handlePointerOver, { passive: true });
    document.addEventListener('pointerout', this.handlePointerOut, { passive: true });
    document.addEventListener('click', this.handleClick, { passive: true });

    this.setupSectionObserver();
  }

  public detach(): void {
    if (!this.attached || typeof window === 'undefined' || typeof document === 'undefined') return;
    this.attached = false;
    this.cancelPendingHover();

    window.removeEventListener('pointermove', this.handlePointerMove);
    document.removeEventListener('pointerover', this.handlePointerOver);
    document.removeEventListener('pointerout', this.handlePointerOut);
    document.removeEventListener('click', this.handleClick);

    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
    this.visibleSectionRatios.clear();
  }

  public refreshObservedSections(): void {
    if (!this.observer || typeof document === 'undefined') return;
    const nodes = document.querySelectorAll('[data-pet-section]');
    nodes.forEach((node) => {
      if (!this.observedElements.has(node)) {
        this.observedElements.add(node);
        this.observer?.observe(node);
      }
    });
  }

  private cancelPendingHover(): void {
    if (this.hoverTimer !== null) {
      clearTimeout(this.hoverTimer);
      this.hoverTimer = null;
    }
    this.activeHoverEl = null;
  }

  private handlePointerMove = (event: PointerEvent): void => {
    if (!this.enabled) return;
    const now = Date.now();
    // Throttle ephemeral gaze updates to ~14Hz; NEVER store pointer trails or trigger dialogue
    if (now - this.lastPointerMoveEmitAt < 70) return;
    this.lastPointerMoveEmitAt = now;

    this.ephemeralGaze = {
      x: event.clientX,
      y: event.clientY,
      updatedAt: now,
    };
    this.callbacks.onPointerGazeUpdate(this.ephemeralGaze);
  };

  private handlePointerOver = (event: PointerEvent): void => {
    if (!this.enabled) return;
    const rawTarget = event.target as Element | null;
    if (!rawTarget || isSensitiveFormElement(rawTarget)) return;

    const semanticEl = rawTarget.closest?.('[data-pet-context]') as HTMLElement | null;
    if (!semanticEl) {
      if (this.activeHoverEl) {
        this.cancelPendingHover();
        this.callbacks.onHoverLeave();
      }
      return;
    }

    if (semanticEl === this.activeHoverEl) return;

    this.cancelPendingHover();
    this.activeHoverEl = semanticEl;

    this.hoverTimer = setTimeout(() => {
      this.hoverTimer = null;
      if (!this.enabled || this.activeHoverEl !== semanticEl) return;
      if (!semanticEl.isConnected) return;
      const now = Date.now();
      const target = extractSemanticTarget(semanticEl, now);
      if (target) {
        this.triggerHoverDwellForTarget(target, now);
      }
    }, this.hoverDwellMs);
  };

  private handlePointerOut = (event: PointerEvent): void => {
    if (!this.activeHoverEl) return;
    const related = event.relatedTarget as Element | null;
    if (related && this.activeHoverEl.contains(related)) return;
    this.cancelPendingHover();
    this.callbacks.onHoverLeave();
  };

  private handleClick = (event: MouseEvent): void => {
    if (!this.enabled) return;
    const rawTarget = event.target as Element | null;
    if (!rawTarget || isSensitiveFormElement(rawTarget)) return;

    // Never interfere with clicks on the cats themselves or accessibility panel
    if (rawTarget.closest?.('[data-pet-layer="true"]')) return;

    const semanticEl = rawTarget.closest?.('[data-pet-context]') as HTMLElement | null;
    if (!semanticEl) return;

    const now = Date.now();
    const target = extractSemanticTarget(semanticEl, now);
    if (target) {
      this.triggerClickForTarget(target, now);
    }
  };

  private setupSectionObserver(): void {
    if (typeof IntersectionObserver === 'undefined' || typeof document === 'undefined') return;

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const sectionId = el.getAttribute('data-pet-section');
          if (!sectionId) continue;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.12) {
            this.visibleSectionRatios.set(sectionId, entry.intersectionRatio);
            this.visitedSections.add(sectionId);
          } else {
            this.visibleSectionRatios.delete(sectionId);
          }
        }

        const visible = Array.from(this.visibleSectionRatios.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([id]) => id);
        this.callbacks.onVisibleSectionsChange(visible, visible[0] ?? null);
      },
      {
        threshold: [0, 0.12, 0.35, 0.6],
      }
    );

    this.refreshObservedSections();

    if (typeof MutationObserver !== 'undefined') {
      this.mutationObserver = new MutationObserver(() => {
        this.refreshObservedSections();
      });
      this.mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }
  }
}
