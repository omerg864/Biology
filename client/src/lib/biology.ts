// ─── Complement Maps ────────────────────────────────────────────────────────

const DNA_COMPLEMENT: Record<string, string> = {
  A: "T",
  T: "A",
  G: "C",
  C: "G",
};

const RNA_COMPLEMENT: Record<string, string> = {
  A: "U",
  U: "A",
  G: "C",
  C: "G",
};

// ─── Codon Table (Standard Genetic Code) ─────────────────────────────────────

const CODON_TABLE: Record<string, string> = {
  // Phenylalanine
  UUU: "F", UUC: "F",
  // Leucine
  UUA: "L", UUG: "L", CUU: "L", CUC: "L", CUA: "L", CUG: "L",
  // Isoleucine
  AUU: "I", AUC: "I", AUA: "I",
  // Methionine (start)
  AUG: "M",
  // Valine
  GUU: "V", GUC: "V", GUA: "V", GUG: "V",
  // Serine
  UCU: "S", UCC: "S", UCA: "S", UCG: "S", AGU: "S", AGC: "S",
  // Proline
  CCU: "P", CCC: "P", CCA: "P", CCG: "P",
  // Threonine
  ACU: "T", ACC: "T", ACA: "T", ACG: "T",
  // Alanine
  GCU: "A", GCC: "A", GCA: "A", GCG: "A",
  // Tyrosine
  UAU: "Y", UAC: "Y",
  // Stop codons
  UAA: "*", UAG: "*", UGA: "*",
  // Histidine
  CAU: "H", CAC: "H",
  // Glutamine
  CAA: "Q", CAG: "Q",
  // Asparagine
  AAU: "N", AAC: "N",
  // Lysine
  AAA: "K", AAG: "K",
  // Aspartic acid
  GAU: "D", GAC: "D",
  // Glutamic acid
  GAA: "E", GAG: "E",
  // Cysteine
  UGU: "C", UGC: "C",
  // Tryptophan
  UGG: "W",
  // Arginine
  CGU: "R", CGC: "R", CGA: "R", CGG: "R", AGA: "R", AGG: "R",
  // Glycine
  GGU: "G", GGC: "G", GGA: "G", GGG: "G",
};

const AMINO_ACID_NAMES: Record<string, string> = {
  A: "Alanine",
  R: "Arginine",
  N: "Asparagine",
  D: "Aspartic Acid",
  C: "Cysteine",
  E: "Glutamic Acid",
  Q: "Glutamine",
  G: "Glycine",
  H: "Histidine",
  I: "Isoleucine",
  L: "Leucine",
  K: "Lysine",
  M: "Methionine",
  F: "Phenylalanine",
  P: "Proline",
  S: "Serine",
  T: "Threonine",
  W: "Tryptophan",
  Y: "Tyrosine",
  V: "Valine",
  "*": "Stop",
};

export type SequenceType = "DNA" | "RNA";

// ─── Validation ──────────────────────────────────────────────────────────────

const VALID_CHARS: Record<string, Set<string>> = {
  DNA: new Set(["A", "T", "G", "C"]),
  RNA: new Set(["A", "U", "G", "C"]),
};

export function validateSequence(seq: string, type: SequenceType): boolean {
  if (!seq) return true;
  const valid = VALID_CHARS[type];
  return seq.toUpperCase().split("").every((ch) => valid.has(ch));
}

export function cleanSequence(seq: string): string {
  return seq.toUpperCase().replace(/\s+/g, "").replace(/[^A-Z]/g, "");
}

// ─── Core Functions ──────────────────────────────────────────────────────────

export function reverseComplement(seq: string, type: SequenceType): string {
  const map = type === "DNA" ? DNA_COMPLEMENT : RNA_COMPLEMENT;
  return cleanSequence(seq)
    .split("")
    .reverse()
    .map((ch) => map[ch] || ch)
    .join("");
}

export function transcribe(
  seq: string,
  direction: "DNA_TO_RNA" | "RNA_TO_DNA"
): string {
  const cleaned = cleanSequence(seq);
  if (direction === "DNA_TO_RNA") {
    return cleaned.replace(/T/g, "U");
  }
  return cleaned.replace(/U/g, "T");
}

export function translate(
  seq: string,
  type: SequenceType,
  readingFrame: number = 1
): { aminoAcids: string; codons: { codon: string; aa: string; name: string }[] } {
  let rnaSeq = cleanSequence(seq);
  if (type === "DNA") {
    rnaSeq = rnaSeq.replace(/T/g, "U");
  }

  const offset = readingFrame - 1;
  const codons: { codon: string; aa: string; name: string }[] = [];
  let aminoAcids = "";

  for (let i = offset; i + 2 < rnaSeq.length; i += 3) {
    const codon = rnaSeq.substring(i, i + 3);
    const aa = CODON_TABLE[codon] || "?";
    codons.push({
      codon,
      aa,
      name: AMINO_ACID_NAMES[aa] || "Unknown",
    });
    aminoAcids += aa;
  }

  return { aminoAcids, codons };
}

export function gcContent(seq: string): number {
  const cleaned = cleanSequence(seq);
  if (!cleaned.length) return 0;
  const gc = cleaned.split("").filter((ch) => ch === "G" || ch === "C").length;
  return (gc / cleaned.length) * 100;
}

export function nucleotideFrequency(
  seq: string,
  type: SequenceType
): Record<string, { count: number; percent: number }> {
  const cleaned = cleanSequence(seq);
  const nucleotides = type === "DNA" ? ["A", "T", "G", "C"] : ["A", "U", "G", "C"];
  const result: Record<string, { count: number; percent: number }> = {};

  for (const n of nucleotides) {
    const count = cleaned.split("").filter((ch) => ch === n).length;
    result[n] = {
      count,
      percent: cleaned.length ? (count / cleaned.length) * 100 : 0,
    };
  }

  return result;
}

export function countSubstring(seq: string, sub: string): number {
  if (!sub) return 0;
  const cleaned = cleanSequence(seq);
  const cleanedSub = cleanSequence(sub);
  if (!cleanedSub || cleanedSub.length > cleaned.length) return 0;

  let count = 0;
  let pos = 0;
  while ((pos = cleaned.indexOf(cleanedSub, pos)) !== -1) {
    count++;
    pos++;  // overlapping matches
  }
  return count;
}

export function findMotifs(
  seq: string,
  motif: string
): { positions: number[]; count: number } {
  const cleaned = cleanSequence(seq);
  const cleanedMotif = cleanSequence(motif);
  if (!cleanedMotif || cleanedMotif.length > cleaned.length) {
    return { positions: [], count: 0 };
  }

  const positions: number[] = [];
  let pos = 0;
  while ((pos = cleaned.indexOf(cleanedMotif, pos)) !== -1) {
    positions.push(pos + 1); // 1-indexed for biology convention
    pos++;
  }

  return { positions, count: positions.length };
}

export function molecularWeight(seq: string, type: SequenceType): number {
  const cleaned = cleanSequence(seq);
  // Average molecular weights for nucleotides (g/mol)
  const weights: Record<string, Record<string, number>> = {
    DNA: { A: 331.2, T: 322.2, G: 347.2, C: 307.2 },
    RNA: { A: 347.2, U: 324.2, G: 363.2, C: 323.2 },
  };
  const w = weights[type];
  return cleaned.split("").reduce((sum, ch) => sum + (w[ch] || 0), 0);
}

export function meltingTemperature(seq: string): number {
  const cleaned = cleanSequence(seq);
  if (cleaned.length === 0) return 0;

  const a = cleaned.split("").filter((ch) => ch === "A").length;
  const t = cleaned.split("").filter((ch) => ch === "T").length;
  const g = cleaned.split("").filter((ch) => ch === "G").length;
  const c = cleaned.split("").filter((ch) => ch === "C").length;

  if (cleaned.length < 14) {
    // Wallace rule for short oligonucleotides
    return 2 * (a + t) + 4 * (g + c);
  }
  // Basic salt-adjusted formula
  return 64.9 + (41 * (g + c - 16.4)) / cleaned.length;
}

export { AMINO_ACID_NAMES, CODON_TABLE };
