const aliases: Record<string, string> = {
  vw: "volkswagen",
  merc: "mercedes",
  mb: "mercedes",
  chevy: "chevrolet",
};

export function queryWordsOf(query: string): string[] {
  return wordsOf(query).map(withoutAlias);
}

export function wordsOf(text: string): string[] {
  const withoutAccents = text.normalize("NFD").replace(/\p{M}/gu, "");
  const lowercase = withoutAccents.toLowerCase();
  const spaced = lowercase.replace(/[-/]/g, " ");
  return spaced.split(/\s+/).filter((word) => word.length > 0);
}

export function matchesEveryWord(name: string, queryWords: string[]): boolean {
  const nameWords = wordsOf(name);
  const joinedName = nameWords.join("");
  return queryWords.every((queryWord) => matchesWord(queryWord, nameWords, joinedName));
}

export function hasEveryWord(name: string, queryWords: string[]): boolean {
  const nameWords = wordsOf(name);
  return queryWords.every((queryWord) => nameWords.includes(queryWord));
}

export function hasWordStartingWith(name: string, queryWord: string): boolean {
  const nameWords = wordsOf(name);
  return nameWords.some((nameWord) => nameWord.startsWith(queryWord));
}

function matchesWord(queryWord: string, nameWords: string[], joinedName: string): boolean {
  const startsAWord = nameWords.some((nameWord) => nameWord.startsWith(queryWord));
  if (startsAWord) {
    return true;
  }
  const longEnough = queryWord.length >= 3;
  return longEnough && joinedName.includes(queryWord);
}

function withoutAlias(word: string): string {
  return aliases[word] ?? word;
}
