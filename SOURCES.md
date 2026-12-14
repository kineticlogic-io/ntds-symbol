# Sources

ntds-symbol is built only from documents approved for public release with unlimited distribution. Every catalog entry carries its citation (`entry.sources`), and the gallery prints it under each symbol.

## Documents used

| Document | Distribution | What it supplies |
|---|---|---|
| **NAVEDTRA 14308A**, *Operations Specialist, Volume 1*, Naval Education and Training Command, September 2010 | Distribution Statement A | The NTDS frame rule (§10.3.6); every symbol in Figure 10-5, *TDS symbology for use in manual plotting* (pp. 10-10 to 10-12); the surface plotting marks in Figure 10-3 (p. 10-6); the formation symbols in Figure 10-2 (p. 10-6); designation and size estimate (§10.3.2.2) |
| **NSWCDD/TR-07/120**, *Common Navy Warfighting Display Symbology Implementation Guide*, NSWC Dahlgren Division, 2007 (DTIC ADA484484) | Approved for public release; distribution unlimited | Navy-specific modifiers carried over from NTDS and SSDS: single-letter modifiers J, K, U, T, N, S (§5.8–5.9), speed leaders (§5.10) and text tags for track number, IFF modes 2 and 3, altitude and free text (§5.12) |
| **MIL-STD-2525D**, *Joint Military Symbology*, 10 June 2014 | Approved for public release | The nine standard identities, the affiliation colours used by `colorMode`, and the numeric SIDC read by `from2525` |
| **MIL-STD-2525C**, *Common Warfighting Symbology*, 17 November 2008 | Distribution A | The letter SIDC read by `from2525` |
| **Cursor on Target** event types, MITRE | Public | The `a-<affiliation>-<dimension>-…` types read by `fromCot` |

## Figure-by-figure coverage

- **Figure 10-5, p. 10-10, left table:** friendly, unknown and hostile air, surface and subsurface; hostile missile; friendly missile; hostile surface and submarine ASCM launch points. All drawn.
- **Figure 10-5, p. 10-10, right table:** own ship, friendly carrier, CAP aircraft, ASW/patrol aircraft, ASW helicopter, downed pilot, man overboard (flashing), emergency IFF, formation center, marshal point, reference point, vital area, PIM, data link reference point, CAP station and corridor. All drawn.
- **Figure 10-5, p. 10-11:** hostile air raid size (unknown or one, few, many) and engaged (friendly surface, hostile surface, hostile subsurface) as modifiers; ESM fix, ESM intercept, ESM intercept bearing with frequency, jamming, acoustic fix, NDC, torpedo noise, acoustic intercept, hydrophone effect, datum and MAD contact as symbols.
- **Figure 10-5, p. 10-12:** torpedo run out, torpedo no run out, water entry point, knuckle, smoke, water slug, flare, decoy and boxed smoke as symbols; hostile, unknown, friendly and hostile missile position histories, fade wave and estimated (dotted) track through `trackHistory`, and each position's mark on its own through `HistoryMark`; own ship (track plot).
- **Figure 10-3, p. 10-6:** own ship (APS), radar fix, cloud or rain squall, dead-in-the-water circle, fade plot, jamming with direction of source, challenged with no IFF reply, EW passive DF (RACKET) and man overboard (APS). Unidentified, hostile and friendly surface contacts and emergency IFF repeat Figure 10-5.
- **Figure 10-2, p. 10-6:** the guide, unit guide, AEW and CAP.
- **Figure 10-7** (TMA symbology) is notation for target motion analysis (aspect angle, bearing rate and so on), not display symbols, so it is not part of the catalog.

## Library conventions

Where these documents are silent, the library makes a choice and says so. Every such catalog entry has `entry.convention` set, and the gallery labels it.

- **Identities beyond friendly, hostile and unknown.** The public NTDS sources define three frames. Pending and neutral use the unknown frame, assumed friend the friendly frame, and suspect, joker and faker the hostile frame, following MIL-STD-2525D's grouping. Joker and faker also carry their J and K letters (NSWCDD/TR-07/120 §5.8). Neutral is told apart from unknown by colour only.
- **Track types for those identities.** Each track type is offered for every identity in its frame family (for example, an assumed-friend carrier).
- **Colours.** NTDS line symbols take the MIL-STD-2525D affiliation colours. The manual itself prints in black, which `colorMode: 'mono'` reproduces.
- **Proportions and line weight.** Measured from the figures in NAVEDTRA 14308A and normalised to a 40-unit friendly circle. No public source gives dimensions.
- **Placement of letters and text tags.** NSWCDD/TR-07/120 names the fields; the library puts the letter at upper right, track number and altitude at right, IFF modes at left and free text below.
- **Speed leader length.** One symbol unit per knot by default (`leaderScale`), with a 12-unit minimum.
- **Engaged bar on other tracks.** The manual shows it on three tracks; the library draws the same bar on any track.

## Not used

Display specifications for operational combat systems are not public and are not used. These include the Aegis Display System specification (WS-21366), the SSDS Mk 2 human-machine interface requirements, and MIL-STD-6016 (Link 16). STANAG 4420 and the 2002 NSWCDD ADS/NTDS comparison reports (TR-02/46, TR-02/48) were not consulted. A contribution that needs any of these is out of scope for this repository.
