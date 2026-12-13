/**
 * The public-release documents this library draws from. Every catalog entry and modifier cites
 * one of these, or states the library convention it follows where the public record is silent.
 */

export const SOURCES = {
  'navedtra-14308a': {
    title: 'Operations Specialist, Volume 1',
    number: 'NAVEDTRA 14308A',
    publisher: 'Naval Education and Training Command, U.S. Navy',
    date: 'September 2010',
    distribution: 'Distribution Statement A: approved for public release; distribution is unlimited',
    note: 'Chapter 10, Plotting: Figure 10-2 (formation symbols), Figure 10-3 (surface plotting symbols) and Figure 10-5 (TDS symbology for use in manual plotting).',
  },
  'nswcdd-tr-07-120': {
    title: 'Common Navy Warfighting Display Symbology Implementation Guide',
    number: 'NSWCDD/TR-07/120',
    publisher: 'Naval Surface Warfare Center, Dahlgren Division',
    date: '2007',
    distribution: 'Approved for public release; distribution is unlimited',
    note: 'Navy-specific modifiers carried over from NTDS and SSDS: single-letter modifiers (§5.8-5.9), speed leaders (§5.10) and text tags (§5.12). DTIC accession ADA484484.',
  },
  'mil-std-2525d': {
    title: 'Joint Military Symbology',
    number: 'MIL-STD-2525D',
    publisher: 'U.S. Department of Defense',
    date: '10 June 2014',
    distribution: 'Approved for public release; distribution is unlimited',
    note: 'Standard identities (pending, unknown, assumed friend, friend, neutral, suspect, hostile, joker, faker), affiliation colours, and the numeric symbol identification code. https://www.jcs.mil/Portals/36/Documents/Doctrine/Other_Pubs/ms_2525d.pdf',
  },
  'mil-std-2525c': {
    title: 'Common Warfighting Symbology',
    number: 'MIL-STD-2525C',
    publisher: 'U.S. Department of Defense',
    date: '17 November 2008',
    distribution: 'Distribution A: approved for public release; distribution is unlimited',
    note: 'The 15-character letter symbol identification code (positions 2 and 3: standard identity and battle dimension). https://www.jcs.mil/Portals/36/Documents/Doctrine/Other_Pubs/ms_2525c.pdf',
  },
  cot: {
    title: 'Cursor on Target (CoT) event type',
    number: 'CoT',
    publisher: 'The MITRE Corporation',
    date: '2004 onward',
    distribution: 'Public',
    note: 'Atom event types a-<affiliation>-<dimension>[-...] mirror the MIL-STD-2525 identity and battle-dimension hierarchy.',
  },
} as const

export type SourceId = keyof typeof SOURCES

export interface Citation {
  readonly source: SourceId
  /** Figure, table, section or page within the source. */
  readonly ref: string
}

export const cite = (source: SourceId, ref: string): Citation => ({ source, ref })

export const FIG_10_2 = cite('navedtra-14308a', 'Figure 10-2, p. 10-6')
export const FIG_10_3 = cite('navedtra-14308a', 'Figure 10-3, p. 10-6')
export const FIG_10_5A = cite('navedtra-14308a', 'Figure 10-5, p. 10-10')
export const FIG_10_5B = cite('navedtra-14308a', 'Figure 10-5 (continued), p. 10-11')
export const FIG_10_5C = cite('navedtra-14308a', 'Figure 10-5 (continued), p. 10-12')
export const SEC_10_3_6 = cite('navedtra-14308a', '§10.3.6, p. 10-10')
export const SEC_10_3_2_2 = cite('navedtra-14308a', '§10.3.2.2, p. 10-7')
