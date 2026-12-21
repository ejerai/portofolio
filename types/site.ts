export type Category = "AI/ML" | "Frontend" | "Backend" | "Android";

export interface Project {
  n: string; // nama
  t: string[]; // [platform, ...stack]
  c: Category[]; // kategori kartu What I do
  d: string; // deskripsi
  y: string; // tahun
  u: string; // link
  i: string; // thumbnail
}

export interface News {
  t: string;
  d: string;
  c: string;
  i: string;
}

export interface Discipline {
  title: string;
  text: string;
  cat: Category | ""; // "" = tampilkan semua project
}
