import { Fragment } from 'react';
import TightText from './TightText';

export interface WordRevealProps {
    text: string;
}

/** Judul dipecah per kata di HTML server, lalu tiap kata naik dari maskernya lewat CSS (.word). */
export default function WordReveal({ text }: WordRevealProps) {
    return text.split(' ').map((w, i) => (
        <Fragment key={i}>
            <span className="word">
                <span>
                    <TightText>{w}</TightText>
                </span>
            </span>{' '}
        </Fragment>
    ));
}
