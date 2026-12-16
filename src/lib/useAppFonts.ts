import { useEffect } from "react";

const ID = "app-fonts";
const SHEET =
  "https://fonts.googleapis.com/css2?family=Poppins:wght@300&family=Roboto:ital,wght@0,400;0,500;0,700;1,700&display=swap";

// The typefaces some of the apps were made with, for once one of those is on screen.
const useAppFonts = () =>
  useEffect(() => {
    if (document.getElementById(ID)) return;
    const link = document.createElement("link");
    link.id = ID;
    link.rel = "stylesheet";
    link.href = SHEET;
    document.head.appendChild(link);
  }, []);

export default useAppFonts;
