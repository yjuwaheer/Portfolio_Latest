import React, { FormEvent } from "react";
// Components
import Glyph from "./Glyph";
import Phone, { Tab } from "./Phone";
import Thumbnails from "./Thumbnails";
// Context
import { useRecord } from "../../contexts/MemoryContext";

interface Recipe {
  name: string;
  cuisine: string;
  meal: string;
  dish: string;
}

// The recipes that can be read in full in my screenshots, in the order of their
// photos in images/recipe-photos.webp.
const RECIPES: Recipe[] = [
  {
    name: "Fish Tikka Kebab Recipe",
    cuisine: "indian",
    meal: "lunch/dinner",
    dish: "main course",
  },
  {
    name: "Fruit Chaat - A Popular Indian Street Food",
    cuisine: "indian",
    meal: "lunch/dinner",
    dish: "main course",
  },
  {
    name: "Refreshing Mint and Lime Sparkler",
    cuisine: "world",
    meal: "lunch/dinner",
    dish: "alcohol cocktail",
  },
  {
    name: "Chicken Vesuvio",
    cuisine: "italian",
    meal: "lunch/dinner",
    dish: "main course",
  },
  {
    name: "Chicken Paprikash",
    cuisine: "central europe",
    meal: "lunch/dinner",
    dish: "main course",
  },
];
// Whose name is all that can be read of the next one in each list.
const NEXT_FOUND = "Cassava Cake";
const NEXT_MINE = "Baked Chicken";

const TABS: Tab[] = [
  { name: "Home", icon: "homeFlat" },
  { name: "Search", icon: "searchSolid" },
  { name: "Add", icon: "plusOutline", openIcon: "plusSolid" },
  { name: "Profile", icon: "face" },
  { name: "Settings", icon: "gearOutline" },
];
const SCREENS = TABS.map(
  ({ name }, index) =>
    [name, `/images/recipe${index + 1}.webp`] as [string, string]
);

const CATEGORIES = [
  { name: "Soup", color: "#0D4770" },
  { name: "Starter", color: "#A30048" },
  { name: "Main", color: "#9F7BC5" },
];
const ROWS = [
  { title: "Chicken Recipes", recipe: "Chicken Vesuvio" },
  { title: "Vegetarian Recipes", recipe: "Vegetable Gravy" },
];
const MEALS = ["Breakfast", "Lunch", "Dinner", "Snack", "Teatime"];
// The longest you can cook something, in minutes.
const LONGEST = 250;

const START = {
  tab: 0,
  // What is typed in the search bar, and what was last searched for.
  search: "",
  searched: "",
  meals: [] as string[],
  sheet: "" as "" | "Meal Type" | "About",
  name: "",
  description: "",
  procedure: "",
  // Out of the longest.
  time: 0.2,
};

const useRecipeApp = () => useRecord("recipe", START);

const RecipeCard = ({ recipe }: { recipe: Recipe }) => (
  <div className="recipe-card">
    <i
      className="recipe-photo"
      style={{ backgroundPositionX: `${RECIPES.indexOf(recipe) * 25}%` }}
    />
    <div>
      <h4>{recipe.name}</h4>
      <p>
        Cuisine Type: <b>{recipe.cuisine}</b>
      </p>
      <p>
        Meal Type: <b>{recipe.meal}</b>
      </p>
      <p>
        Dish Type: <b>{recipe.dish}</b>
      </p>
    </div>
  </div>
);

// The top edge of the next card, as in my screenshots.
const NextCard = ({ name, photo }: { name: string; photo: number }) => (
  <div className="recipe-next">
    <div className="recipe-card">
      <i
        className="recipe-photo-edge"
        style={{ backgroundPositionY: photo * -14.56 }}
      />
      <div>
        <h4>{name}</h4>
      </div>
    </div>
  </div>
);

const Home = () => (
  <div className="recipe-home">
    <div className="recipe-hello">
      <span className="recipe-avatar" />
      <p>
        Hello, <b>User</b>
      </p>
    </div>
    <div className="recipe-feed" data-own-scroll="down">
      <h3>Recipe Categories</h3>
      <div className="recipe-categories">
        {CATEGORIES.map(({ name, color }, index) => (
          <div key={name} style={{ background: color }}>
            <i style={{ backgroundPositionX: `${index * 50}%` }} />
            <b>{name}</b>
          </div>
        ))}
      </div>
      {ROWS.map(({ title, recipe }, index) => (
        <React.Fragment key={title}>
          <h3>{title}</h3>
          <div className="recipe-row">
            <div
              role="img"
              aria-label={recipe}
              className="recipe-large"
              style={{ backgroundPositionY: `${index * 100}%` }}
            />
            <div
              className="recipe-large-edge"
              style={{ backgroundPositionY: `${index * 100}%` }}
            />
          </div>
        </React.Fragment>
      ))}
      <h3>Vegan Recipes</h3>
    </div>
  </div>
);

const Search = () => {
  const [{ search, searched, meals }, change] = useRecipeApp();
  const asked = searched.trim().toLowerCase();
  const all = !asked && !meals.length;
  const found = RECIPES.filter(
    ({ name, cuisine, meal }) =>
      `${name} ${cuisine}`.toLowerCase().includes(asked) &&
      (!meals.length || meals.some((one) => meal.includes(one.toLowerCase())))
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    change((now) => ({ searched: now.search }));
  };

  return (
    <form className="recipe-search" onSubmit={submit}>
      <div className="recipe-search-bar">
        <input
          type="text"
          placeholder="Search for Recipe..."
          aria-label="Search for Recipe"
          value={search}
          onChange={(event) => change({ search: event.target.value })}
        />
        <button type="submit" aria-label="Search">
          <Glyph name="searchSolid" />
        </button>
      </div>
      <button
        type="button"
        className="recipe-filter"
        onClick={() => change({ sheet: "Meal Type" })}
      >
        <Glyph name="filter" />
        <span>Filter</span>
      </button>
      {!found.length && (
        <p className="recipe-none">Sorry! No Results Found :(</p>
      )}
      <div className="recipe-found" data-own-scroll="down">
        {(all ? found.slice(0, 3) : found).map((recipe) => (
          <RecipeCard key={recipe.name} recipe={recipe} />
        ))}
        {all && <NextCard name={NEXT_FOUND} photo={0} />}
      </div>
    </form>
  );
};

const Add = () => {
  const [{ name, description, procedure, time }, change] = useRecipeApp();

  return (
    <div className="recipe-add" data-own-scroll="down">
      <h2>Upload a new recipe</h2>
      <div
        role="img"
        aria-label="Add Recipe Cover. Click here to upload cover"
        className="recipe-cover"
      />
      <label>
        <span>Name</span>
        <input
          type="text"
          placeholder="Enter Recipe Name"
          value={name}
          onChange={(event) => change({ name: event.target.value })}
        />
      </label>
      <label>
        <span>Description</span>
        <textarea
          placeholder="Enter Recipe Description"
          value={description}
          onChange={(event) => change({ description: event.target.value })}
        />
      </label>
      <label className="recipe-time">
        <span>Time to cook</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.004"
          value={time}
          style={{ "--at": `${time * 100}%` } as React.CSSProperties}
          onChange={(event) => change({ time: Number(event.target.value) })}
        />
        <output>{Math.floor(time * LONGEST)} Mins</output>
      </label>
      <label>
        <span>Procedure</span>
        <textarea
          placeholder="Enter Recipe Procedure"
          value={procedure}
          onChange={(event) => change({ procedure: event.target.value })}
        />
      </label>
      <div className="recipe-submit">Submit</div>
    </div>
  );
};

const Profile = () => (
  <div className="recipe-profile">
    <div className="recipe-me">
      <span className="recipe-avatar" />
      <div>
        <h2>John Doe</h2>
        <p>Foodie Person</p>
      </div>
      <b>My Recipes</b>
    </div>
    <div className="recipe-mine" data-own-scroll="down">
      {RECIPES.slice(3).map((recipe) => (
        <RecipeCard key={recipe.name} recipe={recipe} />
      ))}
      <NextCard name={NEXT_MINE} photo={1} />
    </div>
  </div>
);

const Settings = () => {
  const change = useRecipeApp()[1];

  return (
    <div className="recipe-settings">
      <h2>Settings</h2>
      <div>
        <p>
          <Glyph name="person" />
          Account
        </p>
        <button type="button" onClick={() => change({ sheet: "About" })}>
          <Glyph name="info" />
          About
        </button>
        <p>
          <Glyph name="logout" />
          Logout
        </p>
      </div>
    </div>
  );
};

// Slides over the bottom of the screen.
const Sheet = () => {
  const [{ sheet, meals }, change] = useRecipeApp();
  const close = () => change({ sheet: "" });

  const pick = (name: string) =>
    change((now) => ({
      meals: now.meals.includes(name)
        ? now.meals.filter((meal) => meal !== name)
        : [...now.meals, name],
    }));

  return (
    <div className="recipe-sheet">
      <button
        type="button"
        className="recipe-veil"
        aria-label="Close"
        onClick={close}
      />
      <div role="dialog" aria-label={sheet}>
        <button
          type="button"
          className="recipe-close"
          aria-label="Close"
          onClick={close}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="#000000"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M8.5 8.5l7 7M8.5 15.5l7-7" />
          </svg>
        </button>
        <h3>{sheet}</h3>
        {sheet === "Meal Type" ? (
          MEALS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={meals.includes(name)}
              className="recipe-meal"
              onClick={() => pick(name)}
            >
              {name}
            </button>
          ))
        ) : (
          <>
            <p>wtcook ~ Recipe App</p>
            <p>Powered by Edamam</p>
            <p>v1.0.0</p>
          </>
        )}
      </div>
    </div>
  );
};

const PAGES = [Home, Search, Add, Profile, Settings];

// A copy of the Recipe App, made from its code and my screenshots of it.
const RecipeApp = () => {
  const [{ tab, sheet }, change] = useRecipeApp();
  const Page = PAGES[tab];

  return (
    <Phone
      className="recipe"
      width={393}
      time="5:07"
      signColor="#5F5F5F"
      tabs={TABS}
      shown={tab}
      onTab={(index) => change({ tab: index, sheet: "" })}
      keys={
        <svg viewBox="0 0 393 48" fill="#FFFFFF">
          <path d="M103 16v16L87 24z" />
          <circle cx="196.5" cy="24" r="7.5" />
          <path d="M290 16.5h15v15h-15z" />
        </svg>
      }
    >
      <Page />
      {sheet && <Sheet />}
    </Phone>
  );
};

export const RecipeThumbnails = () => {
  const [{ tab }, change] = useRecipeApp();

  return (
    <Thumbnails
      screens={SCREENS}
      shown={tab}
      onPick={(index) => change({ tab: index, sheet: "" })}
    />
  );
};

export default RecipeApp;
