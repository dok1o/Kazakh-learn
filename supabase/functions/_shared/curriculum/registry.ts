export interface Book {
  id: string;
  grade: number;
  subject: string;
  year: number;
  authors: string[];
  publisher: string;
  medium: string;
  track: string;
}
export class TextbookRegistry {
  private books: Map<string, Book>;
  constructor(books: Book[]) {
    this.books = new Map(books.map((b) => [b.id, Object.freeze({ ...b })]));
    if (this.books.size !== books.length) throw Error("Duplicate book ID");
  }
  get(id: string) {
    const b = this.books.get(id);
    if (!b) throw Error("Unknown textbook");
    return structuredClone(b);
  }
  search(query = "", grade?: number) {
    return [...this.books.values()].filter(
      (b) =>
        (!grade || b.grade === grade) &&
        `${b.subject} ${b.authors.join(" ")} ${b.publisher} ${b.year}`
          .toLocaleLowerCase()
          .includes(query.toLocaleLowerCase()),
    );
  }
}
