# Editor guide — JustGreenTz website

For the JustGreenTz team. No technical knowledge needed.

> Screenshots are still to be added: they can only be taken once the real content studio is
> connected (see `docs/OPERATIONS.md`).

## Signing in

1. Open `https://<your-site>/studio`.
2. Sign in with the account that was invited as an Editor.

Everything you change is a **draft** until you press **Publish** (bottom right). Published
changes appear on the website within about a minute.

## How the two languages work

Most text fields have two boxes: **English** and **Kiswahili**. Fill in both. If Kiswahili is
empty, the website shows the English text instead.

## Post a news story

1. Left menu → **News** → **+** (new).
2. Fill in the title (both languages), then press **Generate** next to the slug.
3. Add an **Excerpt** (1–2 lines), a **Cover image** and the **Body**.
4. Choose a **Category** and set **Published** to the date it should show.
5. Press **Publish**.

## Add an event

1. Left menu → **Events** → **+**.
2. **Details** tab: title, type (Cleanup, Workshop, …), date and time, description.
3. **Place** tab: venue, region and, if you have one, the map link.
4. **Registration** tab: turn registration on, set the **capacity** (how many people can come)
   and the registration deadline. When the event is full, new sign-ups go to a waiting list
   automatically.
5. Press **Publish**. The event appears on the Events page and, if it is the next one, on the
   home page.

After the event, open it again and use the **After the event** tab to add a short recap and
photos.

## Update the impact numbers

1. Left menu → **Impact** → **Impact numbers**.
2. Open a number and type the real figure in **Number**. Set **As of** to today's date.
3. Tick **Show on the home page** for up to four numbers.
4. Press **Publish**.

A number that is left **empty** is hidden on the website. Never type `0` as a stand-in — leave
it empty until you have the real figure.

## Show an announcement at the top of the site

Left menu → **Settings** → **Site settings** → **Announcement bar**. Tick **Show the bar**,
write the text, optionally add a link (for example `/events`), and publish. Untick it to remove
the bar.

## Photos

- Every photo needs a short **description (alt text)** for people who cannot see it.
- For photos showing people, tick **consent confirmed** only if those people (or a guardian, for
  children) agreed to be published. Photos without it are not shown.
- Never use photos taken from the internet.

## Replacing placeholder text

Text that starts with `TBC:` is a placeholder waiting for real content. Replace it and publish.
The developer can run a report (`pnpm content:audit`) that lists every placeholder still left.

## Things the website must never contain

No "Donate" buttons, bank details or mobile-money numbers, and no statistics, quotes or partner
names that are not real and approved.

## Where sign-ups go

Volunteer, event, partner and contact forms are saved in the database and emailed to the team
inbox. Reply from your normal email. Never publish a volunteer's or participant's name.
