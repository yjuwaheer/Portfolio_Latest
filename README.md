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
