# About

This is the repo for my personal portfolio to showcase my projects.

## Languages / Tools / Frameworks used

- Typescript
- ReactJS
- Tailwind CSS

## Adding a project

Add an entry to [src/data/projects.ts](src/data/projects.ts). The project's window, page, address and place in the list all follow from it.

To move a project to the Archive, add `archived: true` to its entry. Its page, links and address stay the same. `featured: true` lists it on the home page, as long as it isn't archived.

Its page can show one of these beside the words:

- `live`: the app itself, opened inside the page. Its site has to allow that.
- `screens`: pictures or a film to flip through. For a phone app, add `phone: true`, and the pictures are shown in a phone.
- A copy of the app that you build in [src/components/demos](src/components/demos), and add to the list in its `index.ts`.

## Downloads

An app with `downloads` can be downloaded from its page. The page offers the file for what the visitor is on, and says how to open it the first time. Those steps are in [src/data/systems.ts](src/data/systems.ts).

- Each file belongs in a release of the repo in `DOWNLOADS`, in [src/data/site.ts](src/data/site.ts). The tag of the release is the app and its version, such as `murmur-0.1.0`.
- Only list the systems that have a file. The page leaves out the others.
- For a new version, change `version`, the addresses and the size.
- A phone app also needs `scan`: the address of its page as a QR code, for visitors on a computer. Make one with any QR generator, and save it as an SVG in `public/images/scans`.

## The laptop

The laptop on the home page is a small computer that works. Its files, programs and settings are in [src/lib/laptop](src/lib/laptop), and what you see of them in [src/components/laptop](src/components/laptop).

- What a visitor makes on it is kept in their own browser, and nowhere else. If what is kept changes shape, raise `VERSION` in [src/lib/laptop/saved.ts](src/lib/laptop/saved.ts).
- What is on it at first is in [src/lib/laptop/files.ts](src/lib/laptop/files.ts).
- Its Browser reads Wikipedia, and shows the websites in `WELCOMING`, in [src/lib/laptop/web.ts](src/lib/laptop/web.ts). Any other website opens in a new tab, as most don't allow being shown inside another one.
- The laptop itself is [design/laptop.blend](design/laptop.blend). If its pictures change, the places of its screen and keys in [src/data/laptop.ts](src/data/laptop.ts) have to be measured again.
