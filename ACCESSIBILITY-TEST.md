# Manual screen-reader test (15 minutes)

Automated checks already pass (Lighthouse accessibility 100). A person should still try the site with a screen reader once before launch.

Use NVDA (free, Windows: nvaccess.org) with Edge or Chrome. Turn the speech on, close your eyes or look away, and use only the keyboard.

1. Open the home page. Press `Tab` once: a "Skip to content" link should appear. Press `Enter`: focus jumps to the main content.
2. Press `Tab` through the header: logo, Services menu, links, language switch (EN / FR / AR), theme button, Book a call. Each should be announced with a clear name.
3. Press `H` repeatedly (headings): the order should make sense: the page title, "Six services...", Venture Studio, demos, work.
4. Reach the six service cards: each should be read as a link with its category, name, description and delivery time.
5. The 3D laptop and the 3D demo scenes are decoration and should be silent. Everything they show is also available as normal text and links.
6. Open the demo tabs with the arrow keys. Start a demo, send a chat message with the keyboard, and listen: the new reply should be announced.
7. On the Book page: Tab through the form fields; submit it empty and check that each error is read out.
8. Switch to Arabic (AR): the page should read right-to-left with an Arabic voice.
9. Press `Tab` after choosing "Essential only" on the cookie notice: focus should not get stuck.

Write down anything that is unclear or silent and send it back.
