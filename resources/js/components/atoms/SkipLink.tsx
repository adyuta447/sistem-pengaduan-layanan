export interface SkipLinkProps {
    target?: string;
}

export default function SkipLink({ target = '#main' }: SkipLinkProps) {
    return (
        <a href={target} className="skip-link">
            Langsung ke konten
        </a>
    );
}
