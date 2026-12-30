# Verification report

Every check below was run in Google Chrome by clicking through the real user interface. The same script ran against both versions:

- **Original**: the localStorage version, before any code was changed (branch `backup/localstorage-version`).
- **MERN**: the converted app with a real Express server and MongoDB database.

A "Bug" in the Original column means the feature was already broken before the conversion.

**Result: 55 of 55 browser checks and 30 of 30 API checks pass.** Last run: 30 December 2026.

## Public pages

| # | Feature | Original | MERN |
|---|---|---|---|
| P01 | Home page renders every section | Works | Works |
| P02 | Header menu scrolls to sections | Works | Works |
| P03 | Get Started menu opens member signup, trainer signup, login | Works | Works |
| P04 | Join Now buttons: programs, plans, bottom form | Works | Works |
| P05 | Testimonial next / previous arrows | Works | Works |
| P06 | Protected pages redirect visitors to login | Works | Works |
| P07 | Login page links: Sign up, Login as Admin | Works | Works |
| P08 | Background image loads on login, signup and admin login pages | Bug | Works |

## Member

| # | Feature | Original | MERN |
|---|---|---|---|
| M01 | Wrong password shows "Invalid credentials" | Works | Works |
| M02 | Signup rejects mismatched passwords | Works | Works |
| M03 | Member signup logs in and opens plans page | Works | Works |
| M04 | Plans page: 3 plans with prices; coupon empty / invalid / valid | Works | Works |
| M05 | Simulated payment activates plan and opens dashboard | Works | Works |
| M06 | Trainer list, photos, ratings, search and filter | Works | Works |
| M07 | Select trainer; "My Plans" tab appears; survives refresh | Works | Works |
| M08 | Calendar: add event, persists after refresh | Works | Works |
| M09 | Calendar: edit event | Works | Works |
| M10 | Calendar: past days disabled; delete with cancel and confirm | Works | Works |
| M11 | Change Plan modal: close, then switch plan | Works | Works |
| M12 | Member settings: load, save, persist, duplicate rejected, back button | Works | Works |
| M13 | Role guards: member kept out of trainer/admin pages; login page redirects when logged in | Works | Works |
| M14 | Sign out after a page refresh lands on a working login page | Bug | Works |
| M15 | Log back in: all member data still there; active member skips plans page | Works | Works |
| M16 | Duplicate member signup rejected | Works | Works |
| M17 | john_doe sees assigned workout and diet plan | Works | Works |
| M18 | testmember without membership stays on plans page; dashboard has no "Invalid Date" | Bug | Works |

## Trainer

| # | Feature | Original | MERN |
|---|---|---|---|
| T01 | Trainer login, name, stats, member cards, search | Works | Works |
| T02 | Member avatars load on trainer dashboard | Bug | Works |
| T03 | Edit workout plan: add, change, remove, save | Works | Works |
| T04 | Edit diet plan: add meal and food, remove, save | Works | Works |
| T05 | Heading and button say "Edit" for a member who already has a plan | Bug | Works |
| T06 | A member without a plan gets an empty form, not the previous member's plan | Bug | Works |
| T07 | Create a plan for a member with none (blank fields allowed as before) | Works | Works |
| T08 | Trainer settings: save and persist | Works | Works |
| T09 | Trainer guard: member pages redirect to trainer dashboard | Works | Works |
| T10 | Trainer sign out | Bug | Works |
| T11 | Member sees the trainer's changes | Works | Works |
| T12 | Trainer signup: mismatch alert, photo upload, dashboard | Works | Works |
| T13 | Duplicate trainer signup rejected | Works | Works |
| T14 | New trainer and uploaded photo visible to members; selectable; appears in trainer's list | Works | Works |

## Admin

| # | Feature | Original | MERN |
|---|---|---|---|
| A01 | Wrong admin password rejected | Works | Works |
| A02 | Admin login; login page redirects when already logged in; survives refresh | Works | Works |
| A03 | Members table: data and search | Works | Works |
| A04 | Edit member: cancel, save, persist | Works | Works |
| A05 | Delete member: cancel, confirm, persist | Works | Works |
| A06 | Trainers table: data, search, edit, persist | Works | Works |
| A07 | Delete trainer un-assigns their members | Works | Works |
| A08 | Coupons: list, back button | Works | Works |
| A09 | Coupons: add, duplicate rejected, persists | Works | Works |
| A10 | Coupons: edit and deactivate; delete with cancel/confirm | Works | Works |
| A11 | Admin coupon changes apply at member checkout | Works | Works |
| A12 | Admin logout returns home and locks admin pages | Works | Works |

## MERN requirements (not possible in the original)

| # | Feature | Original | MERN |
|---|---|---|---|
| N01 | Same account works on a second device (separate browser profile) | – | Works |
| N02 | No application data left in localStorage | – | Works |
| N03 | Invalid/expired token sends the user to login instead of a broken page | – | Works |

## API and database checks (30 of 30 pass)

- **Access control**: all 25 protected endpoints reject requests without a token (401) and requests from the wrong role (403). Members cannot reach another member's plans or events, and trainers cannot reach members who are not assigned to them.
- **Tokens**: forged, unsigned and deleted-account tokens are rejected.
- **Passwords**: stored only as bcrypt hashes and never returned by the API.
- **Validation**: missing or invalid fields, NoSQL injection, malformed IDs and malformed JSON get a clean 4xx error. Simultaneous duplicate signups create one account.
- **Payments**: the server calculates the price (Pro Plan with `SUMMER25` is stored as 12000 - 25% = 9000) and ignores amounts sent by the browser.
- **Other**: expired coupons are refused, only the configured origin is allowed by CORS, and repeated failed logins are blocked.

## Real setup

The app was also started with `npm run server` and `npm start`. Member, trainer and admin logins worked, and an event created before a server restart was still there afterwards.

## Appearance

Screenshots of the public, member, trainer and admin pages were compared between the two versions. Layout, colours and text match. The intended differences are the images that used to be missing: the login and signup backgrounds, and the member pictures on the trainer dashboard.

## Bugs fixed

| Bug in the original | Check |
|---|---|
| Signing out after a page refresh got stuck instead of showing the login page | M14, T10 |
| Background image missing on the login, signup and admin login pages | P08 |
| Member pictures missing on the trainer dashboard | T02 |
| Opening the plan form for a member without a plan showed the previous member's plan, and saving copied it to them | T06 |
| The plan form said "Create" for members who already had a plan | T05 |
| The dashboard showed "Invalid Date" for members without a membership. It now shows the existing "No Active Plan" card | M18 |
| Coupons created in lower case could never be used. Codes are now stored in upper case | API check |

## Kept as it was

These behaviours existed in the original and were left alone, because changing them would add or alter features:

- The "Message" buttons do nothing.
- "Total Members" and "Weekly Sessions" on the member dashboard always show 0.
- A membership stays active after its end date.
- A coupon whose expiry date is today is already treated as expired.
