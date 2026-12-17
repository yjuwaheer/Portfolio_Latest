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
- `screens`: pictures or a film to flip through.
- A copy of the app that you build in [src/components/demos](src/components/demos), and add to the list in its `index.ts`.
