/**
 * A single entry in the built-in collection.
 * @typedef {{ id: string, text: string, author?: string | null }} Quote
 */

/**
 * The built-in quote collection. Ids are hand-written and stable across releases, because
 * saved favorites refer to them; never derive an id from a quote's position in this list.
 * @type {readonly Quote[]}
 */
export const QUOTES = Object.freeze([
  {
    id: "roosevelt-fear-itself",
    text: "The only thing we have to fear is fear itself.",
    author: "Franklin D. Roosevelt",
  },
  { id: "descartes-cogito", text: "I think, therefore I am.", author: "René Descartes" },
  {
    id: "socrates-unexamined-life",
    text: "The unexamined life is not worth living.",
    author: "Socrates",
  },
  {
    id: "armstrong-small-step",
    text: "That's one small step for man, one giant leap for mankind.",
    author: "Neil Armstrong",
  },
  {
    id: "kennedy-ask-not",
    text: "Ask not what your country can do for you — ask what you can do for your country.",
    author: "John F. Kennedy",
  },
  {
    id: "king-light-and-love",
    text: "Darkness cannot drive out darkness; only light can do that. Hate cannot drive out hate; only love can do that.",
    author: "Martin Luther King Jr.",
  },
  {
    id: "einstein-imagination",
    text: "Imagination is more important than knowledge.",
    author: "Albert Einstein",
  },
  {
    id: "shakespeare-to-be",
    text: "To be, or not to be, that is the question.",
    author: "William Shakespeare",
  },
  {
    id: "lao-tzu-thousand-miles",
    text: "The journey of a thousand miles begins with one step.",
    author: "Lao Tzu",
  },
  {
    id: "dijkstra-simplicity",
    text: "Simplicity is prerequisite for reliability.",
    author: "Edsger W. Dijkstra",
  },
  {
    id: "knuth-premature-optimization",
    text: "Premature optimization is the root of all evil.",
    author: "Donald Knuth",
  },
  {
    id: "abelson-programs-for-people",
    text: "Programs must be written for people to read, and only incidentally for machines to execute.",
    author: "Harold Abelson",
  },
  {
    id: "fowler-code-humans-understand",
    text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
    author: "Martin Fowler",
  },
  {
    id: "torvalds-show-me-the-code",
    text: "Talk is cheap. Show me the code.",
    author: "Linus Torvalds",
  },
  {
    id: "kay-invent-the-future",
    text: "The best way to predict the future is to invent it.",
    author: "Alan Kay",
  },
  {
    id: "franklin-well-done",
    text: "Well done is better than well said.",
    author: "Benjamin Franklin",
  },
  {
    id: "tolkien-not-all-who-wander",
    text: "Not all those who wander are lost.",
    author: "J. R. R. Tolkien",
  },
  {
    id: "jobs-love-what-you-do",
    text: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
  },
  {
    id: "gibson-future-not-evenly-distributed",
    text: "The future is already here — it's just not very evenly distributed.",
    author: "William Gibson",
  },
  {
    id: "curie-understood",
    text: "Nothing in life is to be feared, it is only to be understood.",
    author: "Marie Curie",
  },
  {
    id: "newton-shoulders-of-giants",
    text: "If I have seen further it is by standing on the shoulders of Giants.",
    author: "Isaac Newton",
  },
  {
    id: "dickinson-hope-feathers",
    text: "“Hope” is the thing with feathers that perches in the soul.",
    author: "Emily Dickinson",
  },
  {
    id: "gretzky-shots-you-dont-take",
    text: "You miss 100% of the shots you don't take.",
    author: "Wayne Gretzky",
  },
  { id: "proverb-measure-twice", text: "Measure twice, cut once.", author: null },
]);
