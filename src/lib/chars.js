/**
 * Shared character emoji map for Smash Melee characters.
 * Used by homepage, events, players, and replays pages.
 */

export const charEmoji = {
  'Fox': '🦊', 'Falco': '🦅', 'Marth': '⚔️', 'Sheik': '🗡️', 'Peach': '🍑',
  'Jigglypuff': '🎈', 'Captain Falcon': '🏎️', 'Falcon': '🏎️', 'Ice Climbers': '🧊',
  'Samus': '🚀', 'Dr. Mario': '💊', 'Mario': '🍄', 'Luigi': '👻', 'Ganondorf': '👹',
  'Ganon': '👹', 'Link': '🛡️', 'Young Link': '🧒', 'Zelda': '✨', 'Mewtwo': '🔮',
  'Mr. Game & Watch': '🟥', 'Game & Watch': '🟥', 'Roy': '🔥', 'Pichu': '⚡',
  'Pikachu': '⚡', 'Yoshi': '🥚', 'Donkey Kong': '🦍', 'DK': '🦍', 'Ness': '🏏',
  'Kirby': '🩷', 'Bowser': '🐢', 'Zelda/Sheik': '🗡️',
};

export function getCharEmoji(char) {
  return charEmoji[char] || '🎮';
}