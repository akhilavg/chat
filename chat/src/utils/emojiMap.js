
export const emojiShortcodes = {
    ":smile:": "😄",
    ":laughing:": "😆",
    ":blush:": "😊",
    ":heart:": "❤️",
    ":sob:": "😭",
    ":thumbsup:": "👍",
    ":fire:": "🔥",
    ":clap:": "👏",
    ":thinking:": "🤔",
    
  };
  
  export function convertShortcodesToEmoji(text) {
    return text.replace(/:\w+:/g, (match) => emojiShortcodes[match] || match);
  }
  