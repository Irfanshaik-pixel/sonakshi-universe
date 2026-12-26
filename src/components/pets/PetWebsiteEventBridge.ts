import type { BeginningsChapterId } from '../../data/beginningsBook';
import type { ExtendedDialogueTrigger } from './dialogues';
import type { PetSiteSection, SemanticInteractionTarget } from './petTypes';

/**
 * Pure semantic bridge mapping website routes, section IDs, and semantic DOM targets
 * into canonical Zara & Ash dialogue triggers. Zero side effects or storage access.
 */
export function resolveSectionFromPathname(pathname: string): PetSiteSection {
  const clean = (pathname || '/').split(/[?#]/)[0].replace(/\/+$/, '') || '/';

  if (clean === '/' || clean === '/home' || clean === '/chapters' || clean === '/verify') {
    return 'home';
  }
  if (clean === '/how-it-started' || clean.startsWith('/how-it-started/')) {
    return 'how-it-started';
  }
  if (clean === '/special-memories' || clean.startsWith('/special-memories/')) {
    return 'special-memories';
  }
  if (clean === '/things-we-hold-dear' || clean.startsWith('/things-we-hold-dear/')) {
    return 'things-we-hold-dear';
  }
  if (clean.startsWith('/chapters/')) {
    return 'chapter-standalone';
  }
  if (clean === '/secret-chamber' || clean.startsWith('/secret-chamber/')) {
    return 'secret-chamber';
  }
  if (clean.startsWith('/people/')) {
    return 'person-story';
  }
  return 'other';
}

export function mapSectionIdToTrigger(sectionId: string): ExtendedDialogueTrigger | null {
  switch (sectionId) {
    case 'birthday-countdown':
    case 'things-we-hold-dear':
      return 'favourites.section.visible';
    case 'birthday-film':
      return 'video.play';
    case 'photo-archive':
      return 'photo.hover.dwell';
    case 'special-memories-cricket':
      return 'special-memories.section.visible';
    case 'beginnings-book':
      return 'chapter.section.visible';
    case 'first-date-map':
      return 'date-memory.section.visible';
    case 'birthday-corridor':
      return 'contributor.station.visible';
    case 'home-hero':
    case 'story-entrances':
    case 'person-archive':
      return 'route.enter';
    default:
      return null;
  }
}

export function mapHoverTargetToTrigger(target: SemanticInteractionTarget): ExtendedDialogueTrigger {
  switch (target.contextKind) {
    case 'navigation':
      return 'navigation.hover.dwell';
    case 'memory-card':
      return 'memory-card.hover.dwell';
    case 'favourite':
      return 'favourite.hover.dwell';
    case 'photo':
      return 'photo.hover.dwell';
    case 'corridor-station':
      return 'contributor.station.visible';
    case 'birthday-corridor':
      return 'letter-corridor.enter';
    case 'birthday-letter':
      return 'letter.envelope.presented';
    case 'first-date-map':
      return 'date-memory.section.visible';
    case 'first-date-stop':
      return 'date-map.stop.select';
    case 'video':
      return 'video.play';
    case 'soundtrack':
      return 'soundtrack.play';
    case 'book-control':
    case 'chapter-card':
      return 'chapter.section.visible';
    default:
      return 'semantic-target.hover.dwell';
  }
}

export function mapClickTargetToTrigger(
  target: SemanticInteractionTarget,
  _ctx?: { section?: PetSiteSection; activeChapterId?: BeginningsChapterId | null }
): ExtendedDialogueTrigger {
  switch (target.contextKind) {
    case 'memory-card':
      return 'cricket-memory.open';
    case 'first-date-stop':
      return 'date-map.stop.select';
    case 'first-date-map':
      return 'date-map.open';
    case 'photo':
      return 'photo.open';
    case 'video':
      return 'video.play';
    case 'soundtrack':
      return 'soundtrack.play';
    case 'book-control':
      return 'book.page.turn';
    case 'chapter-card':
      return 'book.open';
    case 'favourite':
      return 'birthday-folder.open';
    case 'birthday-corridor':
      return 'letter-corridor.enter';
    case 'corridor-station':
      return 'contributor.station.visible';
    case 'birthday-letter':
      return 'letter.envelope.presented';
    default:
      return 'semantic-target.click';
  }
}
