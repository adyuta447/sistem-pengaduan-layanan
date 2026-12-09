export interface TightTextProps {
    children: string;
}

/** Tanda baca di ukuran display punya celah kiri lebar; dibungkus agar bisa dirapatkan secara optis (.punct). */
export default function TightText({ children }: TightTextProps) {
    return children.split(/([.,?])/).map((part, i) => (/^[.,?]$/.test(part) ? <span key={i} className="punct">{part}</span> : part));
}
