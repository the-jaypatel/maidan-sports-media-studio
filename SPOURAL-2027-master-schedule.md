# SPOURAL 2027 – Master Schedule & Information Report

**Status:** Final for the received source set. Jay forwarded 27 PDFs on 28 December 2026 (23:25–23:26 IST) and typed “Done” at 23:27 IST, confirming these are the complete set he is providing. No direct WhatsApp group scan was performed; only the forwarded PDFs were inspected. No separate AIML announcements, correction/reschedule messages, original group names, senders, or original message dates were provided, so later updates (if any exist in the groups) are not reflected and official/latest status cannot be verified from announcement context.

**Handling:** Read-only. No WhatsApp messages were modified, sent, deleted, or forwarded.

**How to read:** Dates/times/venues/team names are transcribed exactly as printed. “Stage (inferred)” means the bracket topology implies the round but the sheet does not print a stage label; winner placeholders are descriptive, not printed text, except in Cricket detailed schedules where placeholders such as “WINNER M-3” are printed. Blank = not printed in the source. `CSPIT-AIML` is the exact printed AIML team name in student draws; Faculty Cricket prints the combined team `CE+AIML`, which is not assumed to be the same as CSPIT-AIML.

## 1. SPOURAL 2027 – Overview

- Event title as printed in the overall schedule: “Annual Sports & Cultural Fest - 2027”, “29TH December,2026 to 11th January 2027”, Day-Wise Schedule (All Games); Reporting Time 9:10 AM to 9:30 AM, Match Start 9:30 AM; Legend: M – Match / S- Semis | F-1 = Final (`SPOURAL_27_Sports_Final_Schedule.pdf` p.1). The filename contains “Final”, but without announcement context this report does not overclaim that it is the latest official version.
- Sports in the overall grid: 36 events (SR. 1–36), expanded to 55 day-blocks in Section 2. Individual fixture PDFs were received for 25 sport/category draws covering Cricket (Boys/Girls/Faculty), Football, Volleyball, Basketball, Badminton, Kabaddi, Handball, Kho-Kho, Table Tennis, Pickle ball, Tug of War (Boys/Girls/Mix), and Ultimate Frisbee (Mix). No fixture PDF was received for Chess or the faculty/box-cricket events listed only in the overall grid (see Section 9); Athletics does not appear in any received source.
- Fixture format: every received draw is a knockout bracket. Student draws have 17 slots (16 bracket matches including one preliminary 11-vs-12 match whose winner meets slot 13; exception: Cricket Girls has 15 scheduled matches because slot 2 is BYE); several Girls/Mix draws print BYE at slot 2 (16 named teams). Faculty Cricket has 16 slots / 15 matches. Only Cricket PDFs include a detailed per-match date/time schedule; all other fixture PDFs give only a tournament date (or date range) and venue in the header, with no per-match dates, times, match numbers, or stage labels.
- Cultural schedule: 33 timed events over Day 1 (11-01-2027), Day 2 (12-01-2027), and Day 3 (13-01-2027) in `Cultural_Schedule.pdf` pp.1–3 — note this extends two days past the sports title end date of 11 January 2027.
- AIML: `CSPIT-AIML` is explicitly listed in every one of the 24 student draws, and `CE+AIML` in Faculty Cricket. No AIML mention appears in the overall sports grid or the cultural schedule, so AIML cultural participation is not evidenced by the received set (Section 6).
- Extraction counts: 27 PDFs inspected, 34 pages total; 398 canonical sport fixture rows (Section 3); 25 confirmed opening AIML-involved fixtures plus conditional progression nodes (Section 4); 55 overall day-blocks; 33 cultural events. Platform exports are in `extracted/` (CSV + JSON with source_file/source_page).

## 2. Complete Sports Schedule

Chronological day-blocks from the overall grid (`SPOURAL_27_Sports_Final_Schedule.pdf`). Cell codes are as printed (M = Match, M-3/M-4 = number of matches that day as printed, S-2 = Semis, F-1 = Final). Reporting 9:10–9:30 AM and Match Start 9:30 AM are printed in the header (p.1); no end times or teams are printed in this document. Where individual fixture PDFs give different dates/venues, see Section 8 conflicts — neither version has been silently discarded.

| Date | Event (as printed) | Category | Cell | Venue (as printed) | Source |
|---|---|---|---|---|---|
| 2026-12-29 (29/12) | Football Boys | Boys | M | Hospital Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2026-12-29 (29/12) | Kabaddi Boys | Boys | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2026-12-30 (30/12) | Football Girls | Girls | M | Hospital Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2026-12-30 (30/12) | Kabaddi Girls | Girls | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2026-12-31 (31/12) | Badminton [B] | [B] | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2026-12-31 (31/12) | Handball boys | boys | M | Outdoor Handball Court | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2026-12-31 (31/12) | Table Tennis Boys | Boys | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2026-12-31 (31/12) | Table Tennis Girls | Girls | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-04 (4/01) | Badminton [G] | [G] | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-04 (4/01) | Cricket Boys | Boys | M-4 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-04 (4/01) | Cricket Girls | Girls | M-3 | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-04 (4/01) | Faculty Badminton (M&F) | Faculty | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-04 (4/01) | Faculty Cricket | Faculty | M-3 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-04 (4/01) | Faculty Tennis Table M&F | Faculty | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-04 (4/01) | Handball girls | girls | M | Outdoor Handball Court | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-04 (4/01) | Table Tennis Boys | Boys | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-04 (4/01) | Table Tennis Girls | Girls | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-05 (5/01) | Box Cricket (F) faculty | faculty | M | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-05 (5/01) | Box Cricket (M) faculty | faculty | M | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-05 (5/01) | Cricket Boys | Boys | M-3 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-05 (5/01) | Cricket Girls | Girls | M-3 | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-05 (5/01) | Faculty Cricket | Faculty | M-3 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-05 (5/01) | Pickleball boys | boys | M | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.3 |
| 2027-01-06 (6/01) | Chess Boys | Boys | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-06 (6/01) | Chess Girls | Girls | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-06 (6/01) | Cricket Boys | Boys | M-3 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-06 (6/01) | Cricket Girls | Girls | M-3 | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-06 (6/01) | Faculty Cricket | Faculty | M-3 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-06 (6/01) | Pickleball girls | girls | M | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.3 |
| 2027-01-06 (6/01) | Volleyball Boys | Boys | M | Indoor Volleyball Court | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-07 (7/01) | Basketball Boys | Boys | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-07 (7/01) | Chess Boys | Boys | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-07 (7/01) | Chess Faculty | Faculty | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-07 (7/01) | Chess Girls | Girls | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-07 (7/01) | Cricket Boys | Boys | M-3 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-07 (7/01) | Cricket Girls | Girls | M-3 | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-07 (7/01) | Faculty Cricket | Faculty | M-3 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-07 (7/01) | Faculty [M] Volleyball | Faculty | M | Indoor Volleyball Court | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-07 (7/01) | Kho Kho boys | boys | M | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-07 (7/01) | Pickleball (F) faculty | faculty | M | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-07 (7/01) | Pickleball (M) faculty | faculty | M | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-07 (7/01) | Tug of War Girls | Girls | M | Outdoor Tug of War Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-07 (7/01) | Volleyball Girls | Girls | M | Indoor Volleyball Court | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-08 (8/01) | Basketball Girls | Girls | M | Indoor Sports, Dinsha Patel | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-08 (8/01) | Cricket Boys | Boys | S-2 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-08 (8/01) | Cricket Girls | Girls | S-2 | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-08 (8/01) | Faculty Cricket | Faculty | S-2 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-08 (8/01) | Faculty Tug of War (M&F) | Faculty | M | Outdoor Tug of War Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-08 (8/01) | Kho –Kho girls | girls | M | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |
| 2027-01-08 (8/01) | Mix Tug of War (B&G) | (B&G) | M | Outdoor Tug of War Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-08 (8/01) | Tug of War Boys | Boys | M | Outdoor Tug of War Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-09 (9/01) | Cricket Boys | Boys | F-1 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-09 (9/01) | Cricket Girls | Girls | F-1 | Dinsha Patel Sports Complex | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-09 (9/01) | Faculty Cricket | Faculty | F-1 | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| 2027-01-09 (9/01) | Frisbee (Mix) | (Mix) | M | CHARUSAT Main Ground | SPOURAL_27_Sports_Final_Schedule.pdf p.2 |

Note: the 11/01 column is blank for every event; there are no 1–3/01 or 10/01 columns. POINT values (10-7-5 / 5-3-1 / -- / blank) are preserved in `extracted/overall_sports_schedule.csv` notes.

## 3. Individual Sport-Wise Fixtures

Complete fixtures for every received sport/category draw, not only AIML matches. Participating-team slot lists are transcribed from page 1 of each draw. For Cricket, the detailed schedule (page 2) is the canonical fixture list; for all other sports the 16 bracket nodes are listed with inferred stage names clearly marked.

### Cricket – Boys

- Source: `SPOURAL_27_Cricket_Boys_Fixture.pdf` (2 pages); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH CRICKET [BOYS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 4th To 11th January 2027 \| VENUE: CHARUSAT Main Ground”; tournament date as printed: 4th To 11th January 2027; venue as printed: CHARUSAT Main Ground.
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BDIAS; 3. MTIN; 4. PDPIAS; 5. RPCP; 6. ARIP; 7. CSPIT CL+EE; 8. CMPICA; 9. DEPSTAR CE; 10. CSPIT-CSE; 11. CSPIT-EC; 12. CSPIT-ME; 13. CSPIT-IT; 14. DEPSTAR-CSE; 15. CSPIT-AIML; 16. DEPSTAR-IT; 17. CSPIT-CE.

| Date | Match | Time | Team A | Team B | Stage (printed) | Venue | Source |
|---|---|---|---|---|---|---|---|
| 04/01/2027 | M-1 | 2:30 PM | MTIN | PDPIAS | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 04/01/2027 | M-2 | 4:00 PM | RPCP | ARIP | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 04/01/2027 | M-3 | 5:30 PM | CSPIT-EC | CSPIT-ME | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 04/01/2027 | M-4 | 7:00 PM | DEPSTAR-IT | CSPIT-CE | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 05/01/2027 | M-5 | 2:30 PM | DEPSTAR-CSE | CSPIT-AIML | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 05/01/2027 | M-6 | 4:00 PM | CSPIT-IT | WINNER M-3 | Round 2 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 05/01/2027 | M-7 | 5:30 PM | IIIM & CLASS | BDIAS | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 06/01/2027 | M-8 | 2:30 PM | CSPIT-CL+EE | CMPICA-DIT | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 06/01/2027 | M-9 | 4:00 PM | DEPSTAR-CE | CSPIT-CSE | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 06/01/2027 | M-10 | 5:30 PM | WINNER M-4 | WINNER M-5 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 07/01/2027 | M-11 | 2:30 PM | WINNER M-6 | WINNER M-9 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 07/01/2027 | M-12 | 4:00 PM | WINNER M-2 | WINNER M-8 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 07/01/2027 | M-13 | 5:30 PM | WINNER M-1 | WINNER M-7 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 08/01/2027 | M-14 | 4:00 PM | WINNER M-10 | WINNER M-11 | Semi-Final 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 08/01/2027 | M-15 | 5:30 PM | WINNER M-12 | WINNER M-13 | Semi-Final 2 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| 9/01/2027 | M-16 | 1:00 PM | WINNER M-14 | WINNER M-15 | FINAL | CHARUSAT Main Ground | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |

Header instructions (p.2): Reporting Time 9:10 AM to 9:30 AM; Match Start 9:30 AM; Overs: 10. See Section 8 for timing/venue conflicts.

### Cricket – Girls

- Source: `SPOURAL_27_Cricket_Girls_Fixture.pdf` (2 pages); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH CRICKET [GIRLS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 4th To 11th January 2027 \| VENUE: CHARUSAT Main Ground”; tournament date as printed: 4th To 11th January 2027; venue as printed: CHARUSAT Main Ground.
- Participating teams & knockout fixture draw slots: 1. PDPIAS; 2. BYE; 3. CMPICA; 4. IIIM & CLASS; 5. BDIAS; 6. ARIP; 7. RPCP; 8. MTIN; 9. CSPIT- CL-EE; 10. DEPSTAR-CSE; 11. CSPIT-CE; 12. DEPSTAR-CE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-AIML; 16. CSPIT-EC; 17. CSPIT-CSE.

| Date | Match | Time | Team A | Team B | Stage (printed) | Venue | Source |
|---|---|---|---|---|---|---|---|
| 04/01/2027 | M-1 | 9:30 AM | CMPICA | IIIM & Class |  | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 04/01/2027 | M-2 | 11:30 AM | BDIAS | ARIP |  | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 04/01/2027 | M-3 | 1:00 PM | DEPSTAR-IT | CSPIT-AIML |  | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 05/01/2027 | M-4 | 9:30 AM | CSPIT- EC | CSPIT-CSE |  | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 05/01/2027 | M-5 | 11:30 AM | DEPSTAR-CSE | CSPIT-CL+EE |  | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 05/01/2027 | M-6 | 1:00 PM | CSPIT-CE | DEPSTAR-CE |  | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 06/01/2027 | M-7 | 9:30 AM | RPCP | MTIN |  | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 06/01/2027 | M-8 | 11:30 AM | CSPIT-IT | WINNER-M-6 |  | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 06/01/2027 | M-9 | 9:30 AM | WINNER M-3 | WINNER M-4 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 07/01/2027 | M-10 | 11:30 AM | WINNER M-5 | WINNER M-8 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 07/01/2027 | M-11 | 9:30 AM | PDPIAS | WINNER M-1 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 07/01/2027 | M-12 | 11:30 AM | WINNER M-2 | WINNER M-7 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 08/01/2027 | M-13 | 9:30 AM | WINNER M-9 | WINNER M-11 | Semi-Final 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 08/01/2027 | M-14 | 11:30 AM | WINNER M-10 | WINNER M-12 | Semi-Final 2 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| 9/01/2027 | M-15 | 10:00 AM | WINNER M-13 | WINNER M-14 | FINAL | CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |

Header instructions (p.2): Reporting Time 9:10 AM to 9:30 AM; Match Start 9:30 AM; Overs: 10. See Section 8 for timing/venue conflicts.

### Cricket – Faculty

- Source: `SPOURAL_27_Cricket_Fcaulty_Fixture.pdf` (2 pages); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH CRICKET [FACULTY] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 4th To 9th January 2027 \| VENUE: CHARUSAT Main Ground”; tournament date as printed: 4th To 9th January 2027; venue as printed: CHARUSAT Main Ground.
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. DEPSTAR; 3. CMPICA; 4. CE+AIML; 5. ARIP; 6. RPCP; 7. CIVIL+ME; 8. BDIAS; 9. CSE+IT; 10. CHRF; 11. CHARUSAT+B; 12. EC+EE+EMD; 13. PDPIAS; 14. MTIN; 15. S N JOSHI MESS; 16. CHARUSAT –A.

| Date | Match | Time | Team A | Team B | Stage (printed) | Venue | Source |
|---|---|---|---|---|---|---|---|
| 04/01/2027 | M-1 | 9:30 AM | IIIM & CLASS | DEPSTAR | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 04/01/2027 | M-2 | 11:30 AM | CMPICA | CE+AIML | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 04/01/2027 | M-3 | 1:00 PM | ARIP | RPCP | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 05/01/2027 | M-4 | 9:30 AM | CIVIL+ME | BDIAS | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 05/01/2027 | M-5 | 11:30 AM | CSE+IT | CHRF | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 05/01/2027 | M-6 | 1:00 PM | CHARUSAT+B | EC+EE+EMD | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 06/01/2027 | M-7 | 9:30 AM | PDPIAS | MTIN | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 06/01/2027 | M-8 | 11:30 AM | WINNER-1 | WINNER-2 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 06/01/2027 | M-9 | 1:00 PM | S N JOSHI MESS | CHARUSAT –A | Round 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 07/01/2027 | M-10 | 9:30 AM | WINNER-7 | WINNER-9 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 07/01/2027 | M-11 | 11:30 AM | WINNER-5 | WINNER-6 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 07/01/2027 | M-12 | 1:00 PM | WINNER-3 | WINNER-4 | Quarter-Final | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 08/01/2027 | M-13 | 9:30 AM | WINNER-10 | WINNER-11 | Semi-Final 1 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 08/01/2027 | M-14 | 11:30 AM | WINNER-8 | WINNER-12 | Semi-Final 2 | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| 9/01/2027 | M-15 | 9:30 AM | WINNER-13 | WINNER-14 | FINAL | CHARUSAT Main Ground | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |

Header instructions (p.2): Reporting Time 9:10 AM to 9:30 AM; Match Start 9:30 AM; Overs: 10. See Section 8 for timing/venue conflicts.

### Football – Boys

- Source: `SPOURAL_27_Football_Boys_Fixture.pdf` (1 page); title as printed: “SPOURAL – 27 \| INTER INSTITUTE / BRANCH FOOTBALL [BOYS] TOURNAMENT – 2027”; tournament date as printed: 29 & 30 December, 2026; venue as printed: CHARUSAT Hospital Ground.
- Participating teams & knockout fixture draw slots: 1. BDIAS; 2. PDPIAS; 3. CMPICA; 4. IIIM & CLASS; 5. RPCP; 6. ARIP; 7. CSPIT-AIML; 8. MTIN; 9. DEPSTAR CE; 10. CSPIT-CE; 11. CSPIT-EC; 12. CSPIT-ME; 13. CSPIT-IT; 14. DEPSTAR-CSE; 15. CSPIT CL+EE; 16. DEPSTAR-IT; 17. CSPIT-CSE.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-EC | CSPIT-ME | Preliminary | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 2 | BDIAS | PDPIAS | Round of 16 | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 3 | CMPICA | IIIM & CLASS | Round of 16 | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 4 | RPCP | ARIP | Round of 16 | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 5 | CSPIT-AIML | MTIN | Round of 16 | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CE | CSPIT-CE | Round of 16 | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-EC vs CSPIT-ME) | CSPIT-IT | Round of 16 | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 8 | DEPSTAR-CSE | CSPIT CL+EE | Round of 16 | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 9 | DEPSTAR-IT | CSPIT-CSE | Round of 16 | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 10 | Winner of (BDIAS vs PDPIAS) | Winner of (CMPICA vs IIIM & CLASS) | Quarter-final | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 11 | Winner of (RPCP vs ARIP) | Winner of (CSPIT-AIML vs MTIN) | Quarter-final | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CE vs CSPIT-CE) | Winner of (Winner of (CSPIT-EC vs CSPIT-ME) vs CSPIT-IT) | Quarter-final | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR-CSE vs CSPIT CL+EE) | Winner of (DEPSTAR-IT vs CSPIT-CSE) | Quarter-final | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 29 & 30 December, 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Football – Girls

- Source: `SPOURAL_27_Football_Girls_Fixture.pdf` (1 page); title as printed: “SPOURAL – 27 \| INTER INSTITUTE / BRANCH FOOTBALL [GIRLS] TOURNAMENT – 2027”; tournament date as printed: 30TH December 2026; venue as printed: CHARUSAT Hospital Ground.
- Participating teams & knockout fixture draw slots: 1. ARIP; 2. BYE; 3. CMPICA; 4. RPCP; 5. BDIAS; 6. PDPIAS; 7. IIIM & CLASS; 8. MTIN; 9. CSPIT- CL-EE; 10. DEPSTAR-CE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-CE; 16. CSPIT-EC; 17. CSPIT-AIML.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 2 | ARIP | BYE | Round of 16 | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 3 | CMPICA | RPCP | Round of 16 | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 4 | BDIAS | PDPIAS | Round of 16 | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 5 | IIIM & CLASS | MTIN | Round of 16 | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 6 | CSPIT- CL-EE | DEPSTAR-CE | Round of 16 | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-CE | Round of 16 | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 9 | CSPIT-EC | CSPIT-AIML | Round of 16 | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 10 | Winner of (ARIP vs BYE) | Winner of (CMPICA vs RPCP) | Quarter-final | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 11 | Winner of (BDIAS vs PDPIAS) | Winner of (IIIM & CLASS vs MTIN) | Quarter-final | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT- CL-EE vs DEPSTAR-CE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-CE) | Winner of (CSPIT-EC vs CSPIT-AIML) | Quarter-final | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 30TH December 2026 | CHARUSAT Hospital Ground | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Volleyball – Boys

- Source: `SPOURAL_27_Volleyball_Boys_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH VOLLEYBALL [BOYS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 5&6 January 2027 \| VENUE: Dinsha Patel Sports Complex. \| PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 5&6 January 2027; venue as printed: Dinsha Patel Sports Complex.
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BDIAS; 3. PDPIAS; 4. ARIP; 5. RPCP; 6. MTIN; 7. CSPIT CL+EE; 8. CMPICA; 9. DEPSTAR CE; 10. CSPIT-CSE; 11. DEPSTAR-IT; 12. CSPIT-ME; 13. CSPIT-CE; 14. DEPSTAR-CSE; 15. CSPIT-AIML; 16. CSPIT-IT; 17. CSPIT-EC.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | DEPSTAR-IT | CSPIT-ME | Preliminary | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BDIAS | Round of 16 | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 3 | PDPIAS | ARIP | Round of 16 | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 4 | RPCP | MTIN | Round of 16 | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 5 | CSPIT CL+EE | CMPICA | Round of 16 | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CE | CSPIT-CSE | Round of 16 | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 7 | Winner of (DEPSTAR-IT vs CSPIT-ME) | CSPIT-CE | Round of 16 | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 8 | DEPSTAR-CSE | CSPIT-AIML | Round of 16 | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 9 | CSPIT-IT | CSPIT-EC | Round of 16 | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BDIAS) | Winner of (PDPIAS vs ARIP) | Quarter-final | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 11 | Winner of (RPCP vs MTIN) | Winner of (CSPIT CL+EE vs CMPICA) | Quarter-final | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CE vs CSPIT-CSE) | Winner of (Winner of (DEPSTAR-IT vs CSPIT-ME) vs CSPIT-CE) | Quarter-final | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR-CSE vs CSPIT-AIML) | Winner of (CSPIT-IT vs CSPIT-EC) | Quarter-final | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 5&6 January 2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Volleyball – Girls

- Source: `SPOURAL_27_Volleyball_Girls_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH VOLLEYBALL [GIRLS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 5th & 6th January,2027 \| VENUE: Dinsha Patel Sports Complex. \| PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 5th & 6th January,2027; venue as printed: Dinsha Patel Sports Complex.
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BYE; 3. CMPICA; 4. PDPIAS; 5. ARIP; 6. RPCP; 7. BDIAS; 8. MTIN; 9. CSPIT-EC; 10. CSPIT- CL-EE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-CE; 16. DEPSTAR-CE; 17. CSPIT-AIML.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BYE | Round of 16 | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 3 | CMPICA | PDPIAS | Round of 16 | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 4 | ARIP | RPCP | Round of 16 | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 5 | BDIAS | MTIN | Round of 16 | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 6 | CSPIT-EC | CSPIT- CL-EE | Round of 16 | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-CE | Round of 16 | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 9 | DEPSTAR-CE | CSPIT-AIML | Round of 16 | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BYE) | Winner of (CMPICA vs PDPIAS) | Quarter-final | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 11 | Winner of (ARIP vs RPCP) | Winner of (BDIAS vs MTIN) | Quarter-final | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT-EC vs CSPIT- CL-EE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-CE) | Winner of (DEPSTAR-CE vs CSPIT-AIML) | Quarter-final | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 5th & 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Basketball – Boys

- Source: `SPOURAL_27_Basketball_Boys_Fixture.pdf` (1 page); title as printed: “SPOURAL – 27 \| INTER INSTITUTE / BRANCH BASKETBALL [BOYS] TOURNAMENT – 2027”; tournament date as printed: 7 & 8 January 2027; venue as printed: Dinsha Patel Sports Complex..
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BDIAS; 3. MTIN; 4. ARIP; 5. RPCP; 6. PDPIAS; 7. DEPSTAR-CSE; 8. CMPICA; 9. DEPSTAR CE; 10. CSPIT-CSE; 11. DEPSTAR-IT; 12. CSPIT-ME; 13. CSPIT-CE; 14. CSPIT CL+EE; 15. CSPIT-AIML; 16. CSPIT-EC; 17. CSPIT-IT.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | DEPSTAR-IT | CSPIT-ME | Preliminary | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BDIAS | Round of 16 | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 3 | MTIN | ARIP | Round of 16 | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 4 | RPCP | PDPIAS | Round of 16 | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 5 | DEPSTAR-CSE | CMPICA | Round of 16 | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CE | CSPIT-CSE | Round of 16 | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 7 | Winner of (DEPSTAR-IT vs CSPIT-ME) | CSPIT-CE | Round of 16 | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 8 | CSPIT CL+EE | CSPIT-AIML | Round of 16 | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 9 | CSPIT-EC | CSPIT-IT | Round of 16 | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BDIAS) | Winner of (MTIN vs ARIP) | Quarter-final | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 11 | Winner of (RPCP vs PDPIAS) | Winner of (DEPSTAR-CSE vs CMPICA) | Quarter-final | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CE vs CSPIT-CSE) | Winner of (Winner of (DEPSTAR-IT vs CSPIT-ME) vs CSPIT-CE) | Quarter-final | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 13 | Winner of (CSPIT CL+EE vs CSPIT-AIML) | Winner of (CSPIT-EC vs CSPIT-IT) | Quarter-final | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 7 & 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Basketball – Girls

- Source: `SPOURAL_27_Basketball_Girls_Fixture.pdf` (1 page); title as printed: “SPOURAL – 27 \| INTER INSTITUTE / BRANCH BASKETBALL [GIRLS] TOURNAMENT – 2027”; tournament date as printed: 7 & 8 January,2027; venue as printed: Dinsha Patel Sports Complex..
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BYE; 3. CMPICA; 4. RPCP; 5. ARIP; 6. PDPIAS; 7. BDIAS; 8. MTIN; 9. CSPIT-EC; 10. CSPIT- CL-EE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-CE; 16. DEPSTAR-CE; 17. CSPIT-AIML.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BYE | Round of 16 | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 3 | CMPICA | RPCP | Round of 16 | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 4 | ARIP | PDPIAS | Round of 16 | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 5 | BDIAS | MTIN | Round of 16 | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 6 | CSPIT-EC | CSPIT- CL-EE | Round of 16 | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-CE | Round of 16 | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 9 | DEPSTAR-CE | CSPIT-AIML | Round of 16 | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BYE) | Winner of (CMPICA vs RPCP) | Quarter-final | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 11 | Winner of (ARIP vs PDPIAS) | Winner of (BDIAS vs MTIN) | Quarter-final | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT-EC vs CSPIT- CL-EE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-CE) | Winner of (DEPSTAR-CE vs CSPIT-AIML) | Quarter-final | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 7 & 8 January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Badminton – Boys

- Source: `SPOURAL_27_Badminton_Boys_Fixture.pdf` (1 page); title as printed: “SPOURAL – 27 \| INTER INSTITUTE / BRANCH BADMINTON [BOYS] TOURNAMENT – 2027”; tournament date as printed: 31ST December,2026; venue as printed: Dinsha Patel Sports Complex..
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BDIAS; 3. MTIN; 4. RPCP; 5. ARIP; 6. PDPIAS; 7. CSPIT CL+EE; 8. CMPICA; 9. DEPSTAR CE; 10. CSPIT-CSE; 11. DEPSTAR-IT; 12. CSPIT-ME; 13. CSPIT-CE; 14. DEPSTAR-CSE; 15. CSPIT-AIML; 16. CSPIT-EC; 17. CSPIT-IT.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | DEPSTAR-IT | CSPIT-ME | Preliminary | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BDIAS | Round of 16 | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 3 | MTIN | RPCP | Round of 16 | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 4 | ARIP | PDPIAS | Round of 16 | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 5 | CSPIT CL+EE | CMPICA | Round of 16 | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CE | CSPIT-CSE | Round of 16 | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 7 | Winner of (DEPSTAR-IT vs CSPIT-ME) | CSPIT-CE | Round of 16 | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 8 | DEPSTAR-CSE | CSPIT-AIML | Round of 16 | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 9 | CSPIT-EC | CSPIT-IT | Round of 16 | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BDIAS) | Winner of (MTIN vs RPCP) | Quarter-final | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 11 | Winner of (ARIP vs PDPIAS) | Winner of (CSPIT CL+EE vs CMPICA) | Quarter-final | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CE vs CSPIT-CSE) | Winner of (Winner of (DEPSTAR-IT vs CSPIT-ME) vs CSPIT-CE) | Quarter-final | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR-CSE vs CSPIT-AIML) | Winner of (CSPIT-EC vs CSPIT-IT) | Quarter-final | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 31ST December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Badminton – Girls

- Source: `SPOURAL_27_Badminton_Girls_Fixture.pdf` (1 page); title as printed: “SPOURAL – 27 \| INTER INSTITUTE / BRANCH BADMINTON [GIRLS] TOURNAMENT – 2027”; tournament date as printed: 4th January,2027; venue as printed: Dinsha Patel Sports Complex..
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BYE; 3. CMPICA; 4. RPCP; 5. ARIP; 6. PDPIAS; 7. BDIAS; 8. MTIN; 9. CSPIT-EC; 10. CSPIT- CL-EE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-AIML; 14. DEPSTAR CE; 15. CSPIT-CE; 16. DEPSTAR-IT; 17. CSPIT-IT.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BYE | Round of 16 | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 3 | CMPICA | RPCP | Round of 16 | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 4 | ARIP | PDPIAS | Round of 16 | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 5 | BDIAS | MTIN | Round of 16 | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 6 | CSPIT-EC | CSPIT- CL-EE | Round of 16 | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-AIML | Round of 16 | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR CE | CSPIT-CE | Round of 16 | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 9 | DEPSTAR-IT | CSPIT-IT | Round of 16 | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BYE) | Winner of (CMPICA vs RPCP) | Quarter-final | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 11 | Winner of (ARIP vs PDPIAS) | Winner of (BDIAS vs MTIN) | Quarter-final | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT-EC vs CSPIT- CL-EE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-AIML) | Quarter-final | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR CE vs CSPIT-CE) | Winner of (DEPSTAR-IT vs CSPIT-IT) | Quarter-final | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 4th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Kabaddi – Boys

- Source: `SPOURAL_27_Kabaddi__Boys_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY SPOURAL – 27 \| INTER INSTITUTE / BRANCH KABADDI [BOYS] TOURNAMENT – 2027 DATE OF TOURNAMENT: 29 & 30 December 2026 \| VENUE: Dinsha Patel Sports Complex. PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 29 & 30 December 2026; venue as printed: Dinsha Patel Sports Complex..
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. PDPIAS; 3. CMPICA; 4. ARIP; 5. RPCP; 6. MTIN; 7. CSPIT-IT; 8. BDIAS; 9. DEPSTAR CE; 10. CSPIT-CSE; 11. DEPSTAR-IT; 12. CSPIT-ME; 13. CSPIT-CE; 14. CSPIT CL+EE; 15. CSPIT-AIML; 16. CSPIT-EC; 17. DEPSTAR-CSE.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | DEPSTAR-IT | CSPIT-ME | Preliminary | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | PDPIAS | Round of 16 | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 3 | CMPICA | ARIP | Round of 16 | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 4 | RPCP | MTIN | Round of 16 | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 5 | CSPIT-IT | BDIAS | Round of 16 | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CE | CSPIT-CSE | Round of 16 | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 7 | Winner of (DEPSTAR-IT vs CSPIT-ME) | CSPIT-CE | Round of 16 | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 8 | CSPIT CL+EE | CSPIT-AIML | Round of 16 | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 9 | CSPIT-EC | DEPSTAR-CSE | Round of 16 | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs PDPIAS) | Winner of (CMPICA vs ARIP) | Quarter-final | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 11 | Winner of (RPCP vs MTIN) | Winner of (CSPIT-IT vs BDIAS) | Quarter-final | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CE vs CSPIT-CSE) | Winner of (Winner of (DEPSTAR-IT vs CSPIT-ME) vs CSPIT-CE) | Quarter-final | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 13 | Winner of (CSPIT CL+EE vs CSPIT-AIML) | Winner of (CSPIT-EC vs DEPSTAR-CSE) | Quarter-final | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 29 & 30 December 2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Kabaddi – Girls

- Source: `SPOURAL_27_Kabaddi_Girls_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY SPOURAL – 27 \| INTER INSTITUTE / BRANCH KABADDI [GIRLS] TOURNAMENT – 2027 DATE OF TOURNAMENT: 29th & 30th December,2026 \| VENUE: Dinsha Patel Sports Complex. PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 29th & 30th December,2026; venue as printed: Dinsha Patel Sports Complex..
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BYE; 3. CMPICA; 4. RPCP; 5. ARIP; 6. PDPIAS; 7. BDIAS; 8. MTIN; 9. CSPIT-EC; 10. CSPIT- CL-EE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-CE; 16. DEPSTAR-CE; 17. CSPIT-AIML.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BYE | Round of 16 | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 3 | CMPICA | RPCP | Round of 16 | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 4 | ARIP | PDPIAS | Round of 16 | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 5 | BDIAS | MTIN | Round of 16 | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 6 | CSPIT-EC | CSPIT- CL-EE | Round of 16 | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-CE | Round of 16 | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 9 | DEPSTAR-CE | CSPIT-AIML | Round of 16 | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BYE) | Winner of (CMPICA vs RPCP) | Quarter-final | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 11 | Winner of (ARIP vs PDPIAS) | Winner of (BDIAS vs MTIN) | Quarter-final | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT-EC vs CSPIT- CL-EE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-CE) | Winner of (DEPSTAR-CE vs CSPIT-AIML) | Quarter-final | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 29th & 30th December,2026 | Dinsha Patel Sports Complex. | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Handball – Boys

- Source: `SPOURAL_27_Handball_Boys_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH HANDBALL [BOYS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: December 31 & 4 January 2027 \| VENUE: Handball Court.”; tournament date as printed: December 31 & 4 January 2027; venue as printed: Handball Court..
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BDIAS; 3. MTIN; 4. ARIP; 5. RPCP; 6. PDPIAS; 7. DEPSTAR-CE; 8. CMPICA; 9. DEPSTAR CSE; 10. CSPIT-AIML; 11. DEPSTAR-IT; 12. CSPIT-ME; 13. CSPIT-IT; 14. CSPIT CL+EE; 15. CSPIT-CSE; 16. CSPIT-CE; 17. CSPIT-EC.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | DEPSTAR-IT | CSPIT-ME | Preliminary | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BDIAS | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 3 | MTIN | ARIP | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 4 | RPCP | PDPIAS | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 5 | DEPSTAR-CE | CMPICA | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CSE | CSPIT-AIML | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 7 | Winner of (DEPSTAR-IT vs CSPIT-ME) | CSPIT-IT | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 8 | CSPIT CL+EE | CSPIT-CSE | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 9 | CSPIT-CE | CSPIT-EC | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BDIAS) | Winner of (MTIN vs ARIP) | Quarter-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 11 | Winner of (RPCP vs PDPIAS) | Winner of (DEPSTAR-CE vs CMPICA) | Quarter-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CSE vs CSPIT-AIML) | Winner of (Winner of (DEPSTAR-IT vs CSPIT-ME) vs CSPIT-IT) | Quarter-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 13 | Winner of (CSPIT CL+EE vs CSPIT-CSE) | Winner of (CSPIT-CE vs CSPIT-EC) | Quarter-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Handball – Girls

- Source: `SPOURAL_27_Handball_Girls_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH HANDBALL [GIRLS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: December 31 & 4 January 2027 \| VENUE: Handball Court.”; tournament date as printed: December 31 & 4 January 2027; venue as printed: Handball Court..
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BYE; 3. CMPICA; 4. RPCP; 5. ARIP; 6. PDPIAS; 7. BDIAS; 8. MTIN; 9. CSPIT-EC; 10. CSPIT- CL-EE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-CE; 16. DEPSTAR-CE; 17. CSPIT-AIML.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BYE | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 3 | CMPICA | RPCP | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 4 | ARIP | PDPIAS | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 5 | BDIAS | MTIN | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 6 | CSPIT-EC | CSPIT- CL-EE | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-CE | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 9 | DEPSTAR-CE | CSPIT-AIML | Round of 16 | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BYE) | Winner of (CMPICA vs RPCP) | Quarter-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 11 | Winner of (ARIP vs PDPIAS) | Winner of (BDIAS vs MTIN) | Quarter-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT-EC vs CSPIT- CL-EE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-CE) | Winner of (DEPSTAR-CE vs CSPIT-AIML) | Quarter-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | December 31 & 4 January 2027 | Handball Court. | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Kho-Kho – Boys

- Source: `SPOURAL_27_Kho-Kho_Boys_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY SPOURAL – 27 \| INTER INSTITUTE / BRANCH KHO-KHO [BOYS] TOURNAMENT – 2027 DATE OF TOURNAMENT: 8 January 2027 \| VENUE: Dinsha Patel Sports Complex. PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 8 January 2027; venue as printed: Dinsha Patel Sports Complex..
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BDIAS; 3. DEPSTAR-CE; 4. ARIP; 5. RPCP; 6. PDPIAS; 7. MTIN; 8. CMPICA; 9. DEPSTAR CSE; 10. CSPIT-CSE; 11. DEPSTAR-IT; 12. CSPIT-ME; 13. CSPIT-CE; 14. CSPIT CL+EE; 15. CSPIT-IT; 16. CSPIT-EC; 17. CSPIT-AIML.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | DEPSTAR-IT | CSPIT-ME | Preliminary | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BDIAS | Round of 16 | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 3 | DEPSTAR-CE | ARIP | Round of 16 | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 4 | RPCP | PDPIAS | Round of 16 | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 5 | MTIN | CMPICA | Round of 16 | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CSE | CSPIT-CSE | Round of 16 | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 7 | Winner of (DEPSTAR-IT vs CSPIT-ME) | CSPIT-CE | Round of 16 | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 8 | CSPIT CL+EE | CSPIT-IT | Round of 16 | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 9 | CSPIT-EC | CSPIT-AIML | Round of 16 | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BDIAS) | Winner of (DEPSTAR-CE vs ARIP) | Quarter-final | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 11 | Winner of (RPCP vs PDPIAS) | Winner of (MTIN vs CMPICA) | Quarter-final | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CSE vs CSPIT-CSE) | Winner of (Winner of (DEPSTAR-IT vs CSPIT-ME) vs CSPIT-CE) | Quarter-final | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 13 | Winner of (CSPIT CL+EE vs CSPIT-IT) | Winner of (CSPIT-EC vs CSPIT-AIML) | Quarter-final | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 8 January 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Kho-Kho – Girls

- Source: `SPOURAL_27_Kho-Kho_Girls_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY SPOURAL – 27 \| INTER INSTITUTE / BRANCH KHO-KHO [GIRLS] TOURNAMENT – 2027 DATE OF TOURNAMENT: 9th January,2027 \| VENUE: Dinsha Patel Sports Complex. PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 9th January,2027; venue as printed: Dinsha Patel Sports Complex..
- Participating teams & knockout fixture draw slots: 1. ARIP; 2. BYE; 3. CMPICA; 4. RPCP; 5. IIIM & CLASS; 6. PDPIAS; 7. BDIAS; 8. MTIN; 9. CSPIT-EC; 10. CSPIT- CL-EE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-CE; 16. DEPSTAR-CE; 17. CSPIT-AIML.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 2 | ARIP | BYE | Round of 16 | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 3 | CMPICA | RPCP | Round of 16 | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 4 | IIIM & CLASS | PDPIAS | Round of 16 | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 5 | BDIAS | MTIN | Round of 16 | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 6 | CSPIT-EC | CSPIT- CL-EE | Round of 16 | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-CE | Round of 16 | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 9 | DEPSTAR-CE | CSPIT-AIML | Round of 16 | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 10 | Winner of (ARIP vs BYE) | Winner of (CMPICA vs RPCP) | Quarter-final | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 11 | Winner of (IIIM & CLASS vs PDPIAS) | Winner of (BDIAS vs MTIN) | Quarter-final | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT-EC vs CSPIT- CL-EE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-CE) | Winner of (DEPSTAR-CE vs CSPIT-AIML) | Quarter-final | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 9th January,2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Table Tennis – Boys

- Source: `SPOURAL_27_Table_tennis__Boys_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH Table Tennis [BOYS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 31st December 2026 \| VENUE: Dinsha Patel Sports Complex. \| PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 31st December 2026; venue as printed: Dinsha Patel Sports Complex.
- Participating teams & knockout fixture draw slots: 1. ARIP; 2. BDIAS; 3. PDPIAS; 4. IIIM & CLASS; 5. RPCP; 6. MTIN; 7. CSPIT CL+EE; 8. CMPICA; 9. DEPSTAR CE; 10. CSPIT-CSE; 11. DEPSTAR-IT; 12. CSPIT-EC; 13. CSPIT-CE; 14. DEPSTAR-CSE; 15. CSPIT-AIML; 16. CSPIT-ME; 17. CSPIT- IT.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | DEPSTAR-IT | CSPIT-EC | Preliminary | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 2 | ARIP | BDIAS | Round of 16 | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 3 | PDPIAS | IIIM & CLASS | Round of 16 | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 4 | RPCP | MTIN | Round of 16 | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 5 | CSPIT CL+EE | CMPICA | Round of 16 | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CE | CSPIT-CSE | Round of 16 | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 7 | Winner of (DEPSTAR-IT vs CSPIT-EC) | CSPIT-CE | Round of 16 | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 8 | DEPSTAR-CSE | CSPIT-AIML | Round of 16 | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 9 | CSPIT-ME | CSPIT- IT | Round of 16 | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 10 | Winner of (ARIP vs BDIAS) | Winner of (PDPIAS vs IIIM & CLASS) | Quarter-final | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 11 | Winner of (RPCP vs MTIN) | Winner of (CSPIT CL+EE vs CMPICA) | Quarter-final | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CE vs CSPIT-CSE) | Winner of (Winner of (DEPSTAR-IT vs CSPIT-EC) vs CSPIT-CE) | Quarter-final | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR-CSE vs CSPIT-AIML) | Winner of (CSPIT-ME vs CSPIT- IT) | Quarter-final | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 31st December 2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Table Tennis – Girls

- Source: `SPOURAL_27_Table_tennis__Girls_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH Table Tennis [GIRLS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 31st December,2026 \| VENUE: Dinsha Patel Sports Complex. \| PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 31st December,2026; venue as printed: Dinsha Patel Sports Complex.
- Participating teams & knockout fixture draw slots: 1. ARIP; 2. BYE; 3. MTIN; 4. PDPIAS; 5. IIIM & CLASS; 6. RPCP; 7. BDIAS; 8. CMPICA; 9. CSPIT-EC; 10. CSPIT- CL-EE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-CE; 16. DEPSTAR-CE; 17. CSPIT-AIML.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 2 | ARIP | BYE | Round of 16 | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 3 | MTIN | PDPIAS | Round of 16 | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 4 | IIIM & CLASS | RPCP | Round of 16 | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 5 | BDIAS | CMPICA | Round of 16 | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 6 | CSPIT-EC | CSPIT- CL-EE | Round of 16 | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-CE | Round of 16 | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 9 | DEPSTAR-CE | CSPIT-AIML | Round of 16 | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 10 | Winner of (ARIP vs BYE) | Winner of (MTIN vs PDPIAS) | Quarter-final | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 11 | Winner of (IIIM & CLASS vs RPCP) | Winner of (BDIAS vs CMPICA) | Quarter-final | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT-EC vs CSPIT- CL-EE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-CE) | Winner of (DEPSTAR-CE vs CSPIT-AIML) | Quarter-final | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 31st December,2026 | Dinsha Patel Sports Complex | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Tug of War – Boys

- Source: `SPOURAL_27_Tug_of_War_Boys_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH TUG OF WAR [BOYS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 7th January 2027 \| VENUE: Dinsha Patel Sports Ground \| PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 7th January 2027; venue as printed: Dinsha Patel Sports Ground.
- Participating teams & knockout fixture draw slots: 1. CMPICA; 2. PDPIAS; 3. CSPIT-AIML; 4. MTIN; 5. RPCP; 6. ARIP; 7. BDIAS; 8. IIIM & CLASS; 9. DEPSTAR CE; 10. CSPIT-CE; 11. CSPIT-CSE; 12. CSPIT-ME; 13. CSPIT-IT; 14. DEPSTAR-CSE; 15. CSPIT CL+EE; 16. DEPSTAR-IT; 17. CSPIT-EC.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | CSPIT-ME | Preliminary | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 2 | CMPICA | PDPIAS | Round of 16 | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 3 | CSPIT-AIML | MTIN | Round of 16 | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 4 | RPCP | ARIP | Round of 16 | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 5 | BDIAS | IIIM & CLASS | Round of 16 | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CE | CSPIT-CE | Round of 16 | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs CSPIT-ME) | CSPIT-IT | Round of 16 | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 8 | DEPSTAR-CSE | CSPIT CL+EE | Round of 16 | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 9 | DEPSTAR-IT | CSPIT-EC | Round of 16 | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 10 | Winner of (CMPICA vs PDPIAS) | Winner of (CSPIT-AIML vs MTIN) | Quarter-final | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 11 | Winner of (RPCP vs ARIP) | Winner of (BDIAS vs IIIM & CLASS) | Quarter-final | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CE vs CSPIT-CE) | Winner of (Winner of (CSPIT-CSE vs CSPIT-ME) vs CSPIT-IT) | Quarter-final | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR-CSE vs CSPIT CL+EE) | Winner of (DEPSTAR-IT vs CSPIT-EC) | Quarter-final | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 7th January 2027 | Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Tug of War – Girls

- Source: `SPOURAL_27_Tug_of_war__Girls_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH TUG OF WAR [GIRLS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 6TH January 2027 \| VENUE: CHARUSAT Dinsha Patel Sports Complex . \| PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 6TH January 2027; venue as printed: CHARUSAT Dinsha Patel Sports Complex.
- Participating teams & knockout fixture draw slots: 1. PDPIAS; 2. BYE; 3. ARIP; 4. RPCP; 5. BDIAS; 6. CMPICA; 7. IIIM & CLASS; 8. MTIN; 9. CSPIT- CL-EE; 10. DEPSTAR-CE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-AIML; 16. CSPIT-CE; 17. CSPIT-EC.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 2 | PDPIAS | BYE | Round of 16 | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 3 | ARIP | RPCP | Round of 16 | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 4 | BDIAS | CMPICA | Round of 16 | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 5 | IIIM & CLASS | MTIN | Round of 16 | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 6 | CSPIT- CL-EE | DEPSTAR-CE | Round of 16 | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-AIML | Round of 16 | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 9 | CSPIT-CE | CSPIT-EC | Round of 16 | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 10 | Winner of (PDPIAS vs BYE) | Winner of (ARIP vs RPCP) | Quarter-final | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 11 | Winner of (BDIAS vs CMPICA) | Winner of (IIIM & CLASS vs MTIN) | Quarter-final | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT- CL-EE vs DEPSTAR-CE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-AIML) | Winner of (CSPIT-CE vs CSPIT-EC) | Quarter-final | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 6TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Tug of War – Mix

- Source: `SPOURAL_27_Tug_of_war__Mix__Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH TUG OF WAR [MIX] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 8TH January 2027 \| VENUE: CHARUSAT Dinsha Patel Sports Complex . \| PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 8TH January 2027; venue as printed: CHARUSAT Dinsha Patel Sports Complex.
- Participating teams & knockout fixture draw slots: 1. CMPICA; 2. ME-CSPIT; 3. ARIP; 4. PDPIAS; 5. MTIN; 6. RPCP; 7. IIIM & CLASS; 8. BDIAS; 9. CSPIT- CL-EE; 10. DEPSTAR-CE; 11. CSPIT-CE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-AIML; 16. CSPIT-CSE; 17. CSPIT-EC.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CE | DEPSTAR-CSE | Preliminary | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 2 | CMPICA | ME-CSPIT | Round of 16 | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 3 | ARIP | PDPIAS | Round of 16 | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 4 | MTIN | RPCP | Round of 16 | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 5 | IIIM & CLASS | BDIAS | Round of 16 | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 6 | CSPIT- CL-EE | DEPSTAR-CE | Round of 16 | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-AIML | Round of 16 | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 9 | CSPIT-CSE | CSPIT-EC | Round of 16 | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 10 | Winner of (CMPICA vs ME-CSPIT) | Winner of (ARIP vs PDPIAS) | Quarter-final | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 11 | Winner of (MTIN vs RPCP) | Winner of (IIIM & CLASS vs BDIAS) | Quarter-final | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 12 | Winner of (CSPIT- CL-EE vs DEPSTAR-CE) | Winner of (Winner of (CSPIT-CE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-AIML) | Winner of (CSPIT-CSE vs CSPIT-EC) | Quarter-final | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 8TH January 2027 | CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Ultimate Frisbee – Mix

- Source: `SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH Ultimate Frisbee [MIX] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 9TH January 2027 \| VENUE: CHARUSAT Cricket Ground. \| PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 9TH January 2027; venue as printed: CHARUSAT Cricket Ground.
- Participating teams & knockout fixture draw slots: 1. IIIM & CLASS; 2. BYE; 3. ARIP; 4. BDIAS; 5. MTIN; 6. RPCP; 7. PDPIAS; 8. CMPICA; 9. CSPIT- CL-EE; 10. DEPSTAR-CE; 11. CSPIT-CE; 12. DEPSTAR-IT; 13. CSPIT-IT; 14. DEPSTAR CSE; 15. CSPIT-AIML; 16. CSPIT-CSE; 17. CSPIT-EC.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CE | DEPSTAR-IT | Preliminary | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 2 | IIIM & CLASS | BYE | Round of 16 | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 3 | ARIP | BDIAS | Round of 16 | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 4 | MTIN | RPCP | Round of 16 | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 5 | PDPIAS | CMPICA | Round of 16 | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 6 | CSPIT- CL-EE | DEPSTAR-CE | Round of 16 | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CE vs DEPSTAR-IT) | CSPIT-IT | Round of 16 | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 8 | DEPSTAR CSE | CSPIT-AIML | Round of 16 | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 9 | CSPIT-CSE | CSPIT-EC | Round of 16 | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 10 | Winner of (IIIM & CLASS vs BYE) | Winner of (ARIP vs BDIAS) | Quarter-final | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 11 | Winner of (MTIN vs RPCP) | Winner of (PDPIAS vs CMPICA) | Quarter-final | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 12 | Winner of (CSPIT- CL-EE vs DEPSTAR-CE) | Winner of (Winner of (CSPIT-CE vs DEPSTAR-IT) vs CSPIT-IT) | Quarter-final | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR CSE vs CSPIT-AIML) | Winner of (CSPIT-CSE vs CSPIT-EC) | Quarter-final | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 9TH January 2027 | CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Pickle Ball – Boys

- Source: `SPOURAL_27_Pickle_ball__Boys_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY SPOURAL – 27 \| INTER INSTITUTE / BRANCH Pickle ball [BOYS] TOURNAMENT – 2027 DATE OF TOURNAMENT: 5th January, 2027 \| VENUE: Dinsha Patel Sports Complex. PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 5th January, 2027; venue as printed: Dinsha Patel Sports Complex..
- Participating teams & knockout fixture draw slots: 1. ARIP; 2. BDIAS; 3. PDPIAS; 4. IIIM & CLASS; 5. RPCP; 6. MTIN; 7. CSPIT CL+EE; 8. CMPICA; 9. DEPSTAR CE; 10. CSPIT-CSE; 11. DEPSTAR-IT; 12. CSPIT-EC; 13. CSPIT-CE; 14. DEPSTAR-CSE; 15. CSPIT-AIML; 16. CSPIT-ME; 17. CSPIT- IT.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | DEPSTAR-IT | CSPIT-EC | Preliminary | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 2 | ARIP | BDIAS | Round of 16 | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 3 | PDPIAS | IIIM & CLASS | Round of 16 | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 4 | RPCP | MTIN | Round of 16 | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 5 | CSPIT CL+EE | CMPICA | Round of 16 | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 6 | DEPSTAR CE | CSPIT-CSE | Round of 16 | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 7 | Winner of (DEPSTAR-IT vs CSPIT-EC) | CSPIT-CE | Round of 16 | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 8 | DEPSTAR-CSE | CSPIT-AIML | Round of 16 | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 9 | CSPIT-ME | CSPIT- IT | Round of 16 | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 10 | Winner of (ARIP vs BDIAS) | Winner of (PDPIAS vs IIIM & CLASS) | Quarter-final | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 11 | Winner of (RPCP vs MTIN) | Winner of (CSPIT CL+EE vs CMPICA) | Quarter-final | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 12 | Winner of (DEPSTAR CE vs CSPIT-CSE) | Winner of (Winner of (DEPSTAR-IT vs CSPIT-EC) vs CSPIT-CE) | Quarter-final | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR-CSE vs CSPIT-AIML) | Winner of (CSPIT-ME vs CSPIT- IT) | Quarter-final | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 5th January, 2027 | Dinsha Patel Sports Complex. | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

### Pickle Ball – Girls

- Source: `SPOURAL_27_Pickle_ball__Girls_Fixture.pdf` (1 page); title as printed: “CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY \| SPOURAL – 27 \| INTER INSTITUTE / BRANCH Pickle ball [GIRLS] TOURNAMENT – 2027 \| DATE OF TOURNAMENT: 6th January,2027\| VENUE: Dinsha Patel Sports Complex. \| PARTICIPATING TEAMS & KNOCKOUT FIXTURE DRAW (17 SLOTS)”; tournament date as printed: 6th January,2027; venue as printed: Dinsha Patel Sports Complex.
- Participating teams & knockout fixture draw slots: 1. ARIP; 2. BYE; 3. MTIN; 4. PDPIAS; 5. IIIM & CLASS; 6. RPCP; 7. BDIAS; 8. CMPICA; 9. CSPIT-EC; 10. CSPIT- CL-EE; 11. CSPIT-CSE; 12. DEPSTAR-CSE; 13. CSPIT-IT; 14. DEPSTAR IT; 15. CSPIT-CE; 16. DEPSTAR-CE; 17. CSPIT-AIML.

| # | Team 1 | Team 2 | Stage (inferred; not printed) | Tournament date (header) | Venue (header) | Source |
|---|---|---|---|---|---|---|
| 1 | CSPIT-CSE | DEPSTAR-CSE | Preliminary | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 2 | ARIP | BYE | Round of 16 | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 3 | MTIN | PDPIAS | Round of 16 | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 4 | IIIM & CLASS | RPCP | Round of 16 | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 5 | BDIAS | CMPICA | Round of 16 | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 6 | CSPIT-EC | CSPIT- CL-EE | Round of 16 | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 7 | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | CSPIT-IT | Round of 16 | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 8 | DEPSTAR IT | CSPIT-CE | Round of 16 | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 9 | DEPSTAR-CE | CSPIT-AIML | Round of 16 | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 10 | Winner of (ARIP vs BYE) | Winner of (MTIN vs PDPIAS) | Quarter-final | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 11 | Winner of (IIIM & CLASS vs RPCP) | Winner of (BDIAS vs CMPICA) | Quarter-final | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 12 | Winner of (CSPIT-EC vs CSPIT- CL-EE) | Winner of (Winner of (CSPIT-CSE vs DEPSTAR-CSE) vs CSPIT-IT) | Quarter-final | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 13 | Winner of (DEPSTAR IT vs CSPIT-CE) | Winner of (DEPSTAR-CE vs CSPIT-AIML) | Quarter-final | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 14 | Winner of Quarter-final 1 (slots 1-4) | Winner of Quarter-final 2 (slots 5-8) | Semi-final | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 15 | Winner of Quarter-final 3 (slots 9-13) | Winner of Quarter-final 4 (slots 14-17) | Semi-final | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |
| 16 | Winner of Semi-final 1 (slots 1-8) | Winner of Semi-final 2 (slots 9-17) | Final | 6th January,2027 | Dinsha Patel Sports Complex | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |

No per-match date, start/end time, match number, pool/group, or special instructions are printed in this draw.

## 4. AIML Department – Complete Sports Schedule

Only entries with explicit AIML evidence are listed. “Confirmed opening fixture” = `CSPIT-AIML` (or Faculty `CE+AIML`) is printed as a team in that match. Later rounds are conditional on winning and are shown as progression notes, not as confirmed AIML fixtures. Per-match dates/times are printed only for Cricket; other sports show the tournament header date/venue.

| Sport | Category | AIML team (as printed) | Opponent (opening fixture) | Date | Time | Venue | Stage | Source |
|---|---|---|---|---|---|---|---|---|
| Cricket | Boys | CSPIT-AIML | DEPSTAR-CSE | 05/01/2027 | 2:30 PM | CHARUSAT Main Ground | Round 1 | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| Cricket | Girls | CSPIT-AIML | DEPSTAR-IT | 04/01/2027 | 1:00 PM | CHARUSAT Main Ground |  | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| Cricket | Faculty | CE+AIML | CMPICA | 04/01/2027 | 11:30 AM | CHARUSAT Main Ground | Round 1 | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2 |
| Football | Boys | CSPIT-AIML | MTIN | 29 & 30 December, 2026 |  | CHARUSAT Hospital Ground | Round of 16 (inferred; not printed) | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| Football | Girls | CSPIT-AIML | CSPIT-EC | 30TH December 2026 |  | CHARUSAT Hospital Ground | Round of 16 (inferred; not printed) | SPOURAL_27_Football_Girls_Fixture.pdf p.1 |
| Volleyball | Boys | CSPIT-AIML | DEPSTAR-CSE | 5&6 January 2027 |  | Dinsha Patel Sports Complex | Round of 16 (inferred; not printed) | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| Volleyball | Girls | CSPIT-AIML | DEPSTAR-CE | 5th & 6th January,2027 |  | Dinsha Patel Sports Complex | Round of 16 (inferred; not printed) | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| Basketball | Boys | CSPIT-AIML | CSPIT CL+EE | 7 & 8 January 2027 |  | Dinsha Patel Sports Complex. | Round of 16 (inferred; not printed) | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1 |
| Basketball | Girls | CSPIT-AIML | DEPSTAR-CE | 7 & 8 January,2027 |  | Dinsha Patel Sports Complex. | Round of 16 (inferred; not printed) | SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| Badminton | Boys | CSPIT-AIML | DEPSTAR-CSE | 31ST December,2026 |  | Dinsha Patel Sports Complex. | Round of 16 (inferred; not printed) | SPOURAL_27_Badminton_Boys_Fixture.pdf p.1 |
| Badminton | Girls | CSPIT-AIML | Winner of (CSPIT-CSE vs DEPSTAR-CSE) | 4th January,2027 |  | Dinsha Patel Sports Complex. | Round of 16 (inferred; not printed) | SPOURAL_27_Badminton_Girls_Fixture.pdf p.1 |
| Kabaddi | Boys | CSPIT-AIML | CSPIT CL+EE | 29 & 30 December 2026 |  | Dinsha Patel Sports Complex. | Round of 16 (inferred; not printed) | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1 |
| Kabaddi | Girls | CSPIT-AIML | DEPSTAR-CE | 29th & 30th December,2026 |  | Dinsha Patel Sports Complex. | Round of 16 (inferred; not printed) | SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| Handball | Boys | CSPIT-AIML | DEPSTAR CSE | December 31 & 4 January 2027 |  | Handball Court. | Round of 16 (inferred; not printed) | SPOURAL_27_Handball_Boys_Fixture.pdf p.1 |
| Handball | Girls | CSPIT-AIML | DEPSTAR-CE | December 31 & 4 January 2027 |  | Handball Court. | Round of 16 (inferred; not printed) | SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| Kho-Kho | Boys | CSPIT-AIML | CSPIT-EC | 8 January 2027 |  | Dinsha Patel Sports Complex. | Round of 16 (inferred; not printed) | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| Kho-Kho | Girls | CSPIT-AIML | DEPSTAR-CE | 9th January,2027 |  | Dinsha Patel Sports Complex. | Round of 16 (inferred; not printed) | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| Table Tennis | Boys | CSPIT-AIML | DEPSTAR-CSE | 31st December 2026 |  | Dinsha Patel Sports Complex | Round of 16 (inferred; not printed) | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1 |
| Table Tennis | Girls | CSPIT-AIML | DEPSTAR-CE | 31st December,2026 |  | Dinsha Patel Sports Complex | Round of 16 (inferred; not printed) | SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| Tug of War | Boys | CSPIT-AIML | MTIN | 7th January 2027 |  | Dinsha Patel Sports Ground | Round of 16 (inferred; not printed) | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| Tug of War | Girls | CSPIT-AIML | DEPSTAR IT | 6TH January 2027 |  | CHARUSAT Dinsha Patel Sports Complex | Round of 16 (inferred; not printed) | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| Tug of War | Mix | CSPIT-AIML | DEPSTAR IT | 8TH January 2027 |  | CHARUSAT Dinsha Patel Sports Complex | Round of 16 (inferred; not printed) | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| Ultimate Frisbee | Mix | CSPIT-AIML | DEPSTAR CSE | 9TH January 2027 |  | CHARUSAT Cricket Ground | Round of 16 (inferred; not printed) | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| Pickle Ball | Boys | CSPIT-AIML | DEPSTAR-CSE | 5th January, 2027 |  | Dinsha Patel Sports Complex. | Round of 16 (inferred; not printed) | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf p.1 |
| Pickle Ball | Girls | CSPIT-AIML | DEPSTAR-CE | 6th January,2027 |  | Dinsha Patel Sports Complex | Round of 16 (inferred; not printed) | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf p.1 |

Total confirmed opening AIML-involved fixtures: 25 (24 × `CSPIT-AIML` student draws + 1 × Faculty Cricket `CE+AIML`).

Conditional progression (only if AIML wins its opening fixture; opponents are bracket placeholders, not confirmed): in each draw the winner of AIML’s opening match advances to the quarter-final node listed in Section 3 and in `extracted/aiml_sports_fixtures.csv` as `conditional_progression_if_aiml_wins` (22 non-Cricket bracket nodes plus Cricket Boys M-10, Cricket Girls M-9, and Faculty Cricket M-8), then to the semi-final and final bracket nodes in Section 3 (semi-final/final conditional rows are not duplicated in the AIML CSV). For Cricket: Boys — winner of M-5 (DEPSTAR-CSE vs CSPIT-AIML, 05/01/2027 2:30 PM) plays WINNER M-4 in M-10 Quarter-Final, 06/01/2027 5:30 PM (`SPOURAL_27_Cricket_Boys_Fixture.pdf` p.2); Girls — winner of M-3 (DEPSTAR-IT vs CSPIT-AIML, 04/01/2027 1:00 PM) plays WINNER M-4 in M-9 Quarter-Final, 06/01/2027 9:30 AM (`SPOURAL_27_Cricket_Girls_Fixture.pdf` p.2); Faculty — winner of M-2 (CMPICA vs CE+AIML, 04/01/2027 11:30 AM) plays WINNER-1 in M-8 Quarter-Final, 06/01/2027 11:30 AM (`SPOURAL_27_Cricket_Fcaulty_Fixture.pdf` p.2). Semi-final/final dates and times for Cricket are in Section 3.

## 5. Complete Cultural Schedule

From `Cultural_Schedule.pdf` (Day 1 p.1, Day 2 p.2, Day 3 p.3). Times are transcribed as printed (individual rows carry no AM/PM; day headers give 9:45 AM to 7:00 PM on Days 1–2 and 9:45 AM to 4:00 PM on Day 3). No participating departments, reporting times, or registration deadlines are printed.

| Date | Stage/Group | Time (as printed) | Event | Venue | Source |
|---|---|---|---|---|---|
| 2027-01-11 (DAY 1) | STAGE 1 - Main Stage | 09:45 to 11:00 | Opening Ceremony | CENTRAL LAWN | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | STAGE 1 - Main Stage | 11:00 to 01:00 | Solo Dance | CENTRAL LAWN | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | STAGE 1 - Main Stage | 01:00 to 02:30 | Mr. & Ms. Charusat - R1 | CENTRAL LAWN | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | STAGE 1 - Main Stage | 02:30 onwards | Group Dance | CENTRAL LAWN | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | STAGE 2 | 10:00 to 12:00 | Classical Dance (Solo) | RPCP SQUARE | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | STAGE 2 | 12:00 to 02:00 | Mime | RPCP SQUARE | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | STAGE 2 | 02:00 to 03:00 | Poetry Writing | RPCP SQUARE | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | STAGE 2 | 03:00 onwards | Ad Making | RPCP SQUARE | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | OFF STAGE | 09.30 onwards | Vaad Vivad | IIIM | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | OFF STAGE | 11:30 to 12:00 | Reel Making | - | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | OFF STAGE | 02:30 to 04:00 | Solo Singing ( 1st Round ) | CMPICA AUDI | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | OFF STAGE | 09.30 to 12.00 | Rangoli | PDPIAS SQUARE | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | OFF STAGE | 11.00 to 02.30 | Short Film Making | CMPICA AUDI | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | OFF STAGE | 12.00 to 01.30 | Nail Art | DEPSTAR SQUARE | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | OFF STAGE | 12.00 to 02.30 | Elocution | IIIM | Cultural_Schedule.pdf p.1 |
| 2027-01-11 (DAY 1) | OFF STAGE | 12.00 to 02.30 | Mehndi | CSPIT-EC SQUARE | Cultural_Schedule.pdf p.1 |
| 2027-01-12 (DAY 2) | STAGE 1 - Main Stage | 09:45 to 01:00 | Folk Dance | CENTRAL LAWN | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | STAGE 1 - Main Stage | 01:00 to 03:00 | Fashion Show (9 Performances) | CENTRAL LAWN | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | STAGE 1 - Main Stage | 03:00 to 04:00 | Solo Singing ( Final Round ) | CENTRAL LAWN | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | STAGE 1 - Main Stage | 04:00 to 07:00 | Fashion Show (9 Performances) | CENTRAL LAWN | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | STAGE 2 | 10:00 to 12:00 | Instrument Playing | RPCP SQUARE | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | STAGE 2 | 12:00 to 02:00 | Storytelling | RPCP SQUARE | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | STAGE 2 | 02:00 onwards | Skit | RPCP SQUARE | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | OFF STAGE | 09.30 to 11:30 | Mandala art | CIVIL-MECH SQUARE ( A7 BUILDING ) | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | OFF STAGE | 09.30 to 10.30 | Photography | - | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | OFF STAGE | 09.30 to 11.30 | Mr. & Ms. Charusat - R2 | CSPIT-EC AUDI ( 2nd FLOOR ) | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | OFF STAGE | 09.30 to 12.00 | On the Spot Painting | CSPIT-EC SQUARE | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | OFF STAGE | 09.30 to 12.00 | Collage Making | DEPSTAR SQUARE | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | OFF STAGE | 11.30 to 01.30 | Clay Modelling | CMPICA SQUARE | Cultural_Schedule.pdf p.2 |
| 2027-01-12 (DAY 2) | OFF STAGE | 11.30 to 02.30 | Cartooning | IIIM SQUARE | Cultural_Schedule.pdf p.2 |
| 2027-01-13 (DAY 3) | STAGE 1 - Main Stage | 09:45 to 12:00 | Mr. & Ms. Charusat - R3 | CENTRAL LAWN | Cultural_Schedule.pdf p.3 |
| 2027-01-13 (DAY 3) | STAGE 1 - Main Stage | 12:00 to 01:30 | Walks : ( CCC, Website Team, Physio Team, CMC, Sports Co-ordinators, IISC Students, ULSC Students, ULSC - ILSC Faculty, Core Committee ) | CENTRAL LAWN | Cultural_Schedule.pdf p.3 |
| 2027-01-13 (DAY 3) | STAGE 1 - Main Stage | 1:30 onwards | Result and Closing Ceremony | CENTRAL LAWN | Cultural_Schedule.pdf p.3 |

## 6. AIML Department – Cultural Participation

No AIML mention, department list, or AIML-specific cultural announcement appears in `Cultural_Schedule.pdf` or any other received PDF. AIML cultural participation, event dates/reporting times for AIML, and registration details are therefore **not evidenced** by the received set and are not assumed. The only named participant groups are in the Day 3 “Walks” entry (CCC, Website Team, Physio Team, CMC, Sports Co-ordinators, IISC Students, ULSC Students, ULSC - ILSC Faculty, Core Committee) on 13-01-2027, 12:00 to 01:30, CENTRAL LAWN (`Cultural_Schedule.pdf` p.3).

## 7. Important Dates and Deadlines

| Date/time | Item | Applies to | Source | Status |
|---|---|---|---|---|
| 29 Dec 2026 – 11 Jan 2027 | Sports fest title range; reporting 9:10–9:30 AM, match start 9:30 AM | All sports (overall grid) | SPOURAL_27_Sports_Final_Schedule.pdf p.1 | Printed; conflicts in Section 8 |
| 11 Jan 2027, 09:45 onwards | Cultural Day 1 incl. Opening Ceremony 09:45–11:00, CENTRAL LAWN | Cultural | Cultural_Schedule.pdf p.1 | Printed |
| 12 Jan 2027, 09:45 onwards | Cultural Day 2 | Cultural | Cultural_Schedule.pdf p.2 | Printed |
| 13 Jan 2027, 1:30 onwards | Result and Closing Ceremony, CENTRAL LAWN | Cultural | Cultural_Schedule.pdf p.3 | Printed |
| 9 Jan 2027 | Cricket finals: Faculty 9:30 AM, Girls 10:00 AM, Boys 1:00 PM, CHARUSAT Main Ground (venue conflict for Girls, Section 8) | Cricket | Cricket fixture PDFs p.2 | Printed |
| — | Registration deadlines | Sports & cultural | — | Not printed in any received PDF |
| — | Cultural reporting times | Cultural | — | Not printed |

## 8. Latest Updates and Schedule Changes

No correction, reschedule, cancellation, or revised-version messages were provided, and original message dates/groups are unknown, so no “latest official version” can be established beyond the documents themselves. The overall grid filename says “Final” (`SPOURAL_27_Sports_Final_Schedule.pdf`), but that alone is not treated as proof of official/latest status. The following internal conflicts between the overall grid and individual fixture PDFs (or within a document) are preserved for verification before publishing to the platform:

| Item | Version A | Version B | Source B |
|---|---|---|---|
| Football Boys dates | Overall: M on 29/12 only (p.1) | Fixture header: 29 & 30 December, 2026 | SPOURAL_27_Football_Boys_Fixture.pdf p.1 |
| Volleyball Boys dates | Overall: M on 6/01 only (p.1) | Fixture header: 5&6 January 2027 | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1 |
| Volleyball Girls dates | Overall: M on 7/01 only (p.1) | Fixture header: 5th & 6th January,2027 | SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| Tug of War Boys date/venue | Overall: 8/01, Outdoor Tug of War Ground (p.1) | Fixture: 7th January 2027, Dinsha Patel Sports Ground | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf p.1 |
| Tug of War Girls date/venue | Overall: 7/01, Outdoor Tug of War Ground (p.1) | Fixture: 6TH January 2027, CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf p.1 |
| Mix Tug of War venue | Overall: 8/01, Outdoor Tug of War Ground (p.1) | Fixture: 8TH January 2027, CHARUSAT Dinsha Patel Sports Complex | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf p.1 |
| Basketball Boys/Girls dates | Overall: Boys M 7/01, Girls M 8/01 (p.2) | Both fixture headers: 7 & 8 January 2027 | SPOURAL_27_Basketball_Boys_Fixture.pdf p.1; SPOURAL_27_Basketball_Girls_Fixture.pdf p.1 |
| Table Tennis Boys/Girls dates | Overall: M on 31/12 and 4/01 for both (p.2) | Both fixture headers: 31st December 2026 only | SPOURAL_27_Table_tennis__Boys_Fixture.pdf p.1; SPOURAL_27_Table_tennis__Girls_Fixture.pdf p.1 |
| Kabaddi Boys/Girls dates | Overall: Boys M 29/12, Girls M 30/12 (p.2) | Both fixture headers: 29 & 30 December 2026 | SPOURAL_27_Kabaddi__Boys_Fixture.pdf p.1; SPOURAL_27_Kabaddi_Girls_Fixture.pdf p.1 |
| Handball Boys/Girls dates | Overall: boys M 31/12, girls M 4/01 (p.2) | Both fixture headers: December 31 & 4 January 2027 (December year not printed) | SPOURAL_27_Handball_Boys_Fixture.pdf p.1; SPOURAL_27_Handball_Girls_Fixture.pdf p.1 |
| Kho-Kho Boys date | Overall: M on 7/01 (p.2) | Fixture: 8 January 2027 | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf p.1 |
| Kho-Kho Girls date | Overall: M on 8/01 (p.2) | Fixture: 9th January,2027 | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf p.1 |
| Cricket Girls venue | Overall: Dinsha Patel Sports Complex (p.1) | Fixture header/schedule: CHARUSAT Main Ground | SPOURAL_27_Cricket_Girls_Fixture.pdf pp.1–2 |
| Cricket Boys/Girls date range | Headers: 4th To 11th January 2027 | Detailed schedules end with FINAL on 9/01/2027; overall 11/01 column blank | SPOURAL_27_Cricket_Boys_Fixture.pdf pp.1–2; SPOURAL_27_Cricket_Girls_Fixture.pdf pp.1–2; SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| Cricket Boys start instruction | Header: Reporting 9:10–9:30 AM, Match Start 9:30 AM (p.2) | All Boys matches timed 2:30–7:00 PM | SPOURAL_27_Cricket_Boys_Fixture.pdf p.2 |
| Cricket Girls schedule overlaps | M-7 and M-9 both 06/01/2027 9:30 AM; M-10 and M-12 both 07/01/2027 11:30 AM; stage blank for M-1–M-8 | Same venue header (CHARUSAT Main Ground) | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2 |
| Fest end date | Sports title: to 11th January 2027 (overall p.1) | Cultural Day 3 is 13-01-2027 with closing ceremony | Cultural_Schedule.pdf p.3 |
| Ultimate Frisbee venue naming | Overall Frisbee (Mix) 9/01: CHARUSAT Main Ground (p.2) | Fixture: 9TH January 2027, CHARUSAT Cricket Ground | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf p.1 |
| Cricket Girls vs Faculty same-ground time clashes | Both detailed schedules print CHARUSAT Main Ground with identical start times 12 times across 04–08/01/2027 (incl. both semi-finals 08/01 9:30 & 11:30 AM); finals 9/01 Faculty 9:30 AM vs Girls 10:00 AM | Overall grid venue for Cricket Girls is Dinsha Patel Sports Complex, which would resolve the clash if correct — organiser confirmation needed | SPOURAL_27_Cricket_Girls_Fixture.pdf p.2; SPOURAL_27_Cricket_Fcaulty_Fixture.pdf p.2; SPOURAL_27_Sports_Final_Schedule.pdf p.1 |
| Volleyball venue naming | Overall: Indoor Volleyball Court (p.1) | Fixture headers: Dinsha Patel Sports Complex (both Boys and Girls) | SPOURAL_27_Volleyball_Boys_Fixture.pdf p.1; SPOURAL_27_Volleyball_Girls_Fixture.pdf p.1 |
| Indoor venue naming variants | Overall uses Indoor Sports, Dinsha Patel / Dinsha Patel Sports Complex / Outdoor Handball Court / Outdoor Tug of War Ground | Fixture headers use Dinsha Patel Sports Complex / Handball Court / Dinsha Patel Sports Ground variants for the same events | Fixture PDFs p.1 (see Section 3 per draw) |

Team-name spelling variants are preserved exactly per document (e.g. `CSPIT CL+EE` vs `CSPIT- CL-EE` vs `CSPIT-CL+EE`; `DEPSTAR CE/IT/CSE` vs hyphenated forms; `CMPICA` vs `CMPICA-DIT` in Cricket Boys M-8; `IIIM & Class` in Cricket Girls M-1). Normalise only in the platform layer, keeping the printed form in source fields. Coordinator contact numbers printed identically for different people in some sheets (e.g. Basketball/Football Boys) were not reproduced in this report; verify before publishing any contact details.

## 9. Missing Information / Unconfirmed Details

- Provenance: original WhatsApp group names, senders, original message dates, and any announcement context were not provided. Intake provenance only: forwarded to Muse 28 Dec 2026, 23:25–23:26 IST; Jay typed “Done” 23:27 IST. Official/latest status of every document is therefore unconfirmed.
- No correction/reschedule/cancellation messages were provided; if organisers issued updates in WhatsApp groups, they are not in this report.
- Per-match dates, start/end times, match numbers, and printed stage labels are missing for every non-Cricket fixture (22 draws). Multi-day tournaments (Football Boys, Basketball Boys/Girls, Volleyball Boys/Girls, Kabaddi Boys/Girls, Handball Boys/Girls) do not state which match is on which day.
- End times are not printed for any sports fixture. Cultural rows have no AM/PM per row and two venues are printed “-” (Reel Making, Photography).
- No fixture PDFs received for overall-grid events: Chess Boys/Girls/Faculty, Faculty Volleyball, Faculty Tug of War, Faculty Badminton, Faculty Table Tennis, Box Cricket (M/F) faculty, Pickleball (M/F) faculty. No Athletics or other sports beyond the overall grid are evidenced.
- AIML cultural participation, cultural registration deadlines, and cultural reporting times are not evidenced (Section 6). Sports registration deadlines are likewise not printed.
- BYE advancement rules are not stated in draws printing BYE at slot 2; bracket progression past the opening round is conditional on results that have not been provided.
- Handball header “December 31 & 4 January 2027” does not print the December year; 31 December 2026 is the only reading consistent with the fest range but is flagged, not asserted as printed.
- Conflicts in Section 8 (dates/venues/overlaps) need organiser confirmation before platform publication.
- No unreadable pages: all 34 rendered pages were legible and cross-checked against extracted text. Ambiguities are the bracket-stage inference, BYE handling, name variants, and conflicts above.

## 10. Source References

All sources were forwarded by Jay in WhatsApp on 28 December 2026, 23:25–23:26 IST; original group/sender/message date: not provided. Evidence (extracted text + rendered pages) is under `extracted/evidence/<document-slug>/`; worker extractions under `extracted/workers/`.

| # | Document | Pages | Used for | Official/latest? |
|---|---|---|---|---|
| 1 | SPOURAL_27_Sports_Final_Schedule.pdf | 3 | Section 2 overall day-blocks; overview; conflicts | Filename says “Final”; official/latest unconfirmed (no announcement context) |
| 2 | Cultural_Schedule.pdf | 3 | Sections 5–7 cultural schedule | Unconfirmed (no announcement context) |
| 3 | SPOURAL_27_Cricket_Boys_Fixture.pdf | 2 | Section 3 Cricket Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 4 | SPOURAL_27_Cricket_Girls_Fixture.pdf | 2 | Section 3 Cricket Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 5 | SPOURAL_27_Cricket_Fcaulty_Fixture.pdf | 2 | Section 3 Cricket Faculty fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 6 | SPOURAL_27_Football_Boys_Fixture.pdf | 1 | Section 3 Football Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 7 | SPOURAL_27_Football_Girls_Fixture.pdf | 1 | Section 3 Football Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 8 | SPOURAL_27_Volleyball_Boys_Fixture.pdf | 1 | Section 3 Volleyball Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 9 | SPOURAL_27_Volleyball_Girls_Fixture.pdf | 1 | Section 3 Volleyball Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 10 | SPOURAL_27_Basketball_Boys_Fixture.pdf | 1 | Section 3 Basketball Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 11 | SPOURAL_27_Basketball_Girls_Fixture.pdf | 1 | Section 3 Basketball Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 12 | SPOURAL_27_Badminton_Boys_Fixture.pdf | 1 | Section 3 Badminton Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 13 | SPOURAL_27_Badminton_Girls_Fixture.pdf | 1 | Section 3 Badminton Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 14 | SPOURAL_27_Kabaddi__Boys_Fixture.pdf | 1 | Section 3 Kabaddi Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 15 | SPOURAL_27_Kabaddi_Girls_Fixture.pdf | 1 | Section 3 Kabaddi Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 16 | SPOURAL_27_Handball_Boys_Fixture.pdf | 1 | Section 3 Handball Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 17 | SPOURAL_27_Handball_Girls_Fixture.pdf | 1 | Section 3 Handball Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 18 | SPOURAL_27_Kho-Kho_Boys_Fixture.pdf | 1 | Section 3 Kho-Kho Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 19 | SPOURAL_27_Kho-Kho_Girls_Fixture.pdf | 1 | Section 3 Kho-Kho Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 20 | SPOURAL_27_Table_tennis__Boys_Fixture.pdf | 1 | Section 3 Table Tennis Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 21 | SPOURAL_27_Table_tennis__Girls_Fixture.pdf | 1 | Section 3 Table Tennis Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 22 | SPOURAL_27_Tug_of_War_Boys_Fixture.pdf | 1 | Section 3 Tug of War Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 23 | SPOURAL_27_Tug_of_war__Girls_Fixture.pdf | 1 | Section 3 Tug of War Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 24 | SPOURAL_27_Tug_of_war__Mix__Fixture.pdf | 1 | Section 3 Tug of War Mix fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 25 | SPOURAL_27_Ultimate_Frisbee__Mix__Fixture.pdf | 1 | Section 3 Ultimate Frisbee Mix fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 26 | SPOURAL_27_Pickle_ball__Boys_Fixture.pdf | 1 | Section 3 Pickle Ball Boys fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |
| 27 | SPOURAL_27_Pickle_ball__Girls_Fixture.pdf | 1 | Section 3 Pickle Ball Girls fixtures; Section 4 AIML opening fixture | Unconfirmed (no announcement context) |

Exports: `extracted/sports_fixtures.csv` (398 rows), `extracted/aiml_sports_fixtures.csv`, `extracted/overall_sports_schedule.csv` (55 rows), `extracted/cultural_schedule.csv` (33 rows), `extracted/spoural_2027.json` — all with `source_file` and `source_page` fields.
