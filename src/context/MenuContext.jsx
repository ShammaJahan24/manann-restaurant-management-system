"use client";

import { createContext, useContext, useEffect, useState } from "react";

const MenuContext = createContext(null);

const defaultCategories = [
  { id: 1, name: "All Items" },
  { id: 2, name: "Burgers" },
  { id: 3, name: "Pizza" },
  { id: 4, name: "Drinks" },
  { id: 5, name: "Desserts" },
];

const defaultMenuItems = [
  {
    id: 1,
    name: "Classic Beef Burger",
    description: "Juicy beef patty with cheese, lettuce and special sauce.",
    price: 450,
    category: "Burgers",
    image: "",
    available: true,
    variations: ["Regular", "Large"],
    addons: ["Extra Cheese", "Extra Patty"],
  },
  {
    id: 2,
    name: "Chicken Burger",
    description: "Crispy chicken fillet with fresh vegetables.",
    price: 350,
    category: "Burgers",
    image: "",
    available: true,
    variations: ["Regular", "Large"],
    addons: ["Extra Cheese"],
  },
  {
    id: 3,
    name: "Chicken Pizza",
    description: "Chicken, mozzarella cheese and special pizza sauce.",
    price: 750,
    category: "Pizza",
    image: "",
    available: true,
    variations: ["Small", "Medium", "Large"],
    addons: ["Extra Cheese", "Olives"],
  },
  {
    id: 4,
    name: "Fresh Lime Juice",
    description: "Freshly prepared lime juice.",
    price: 120,
    category: "Drinks",
    image: "",
    available: false,
    variations: ["Regular", "Large"],
    addons: [],
  },
  {
    id: 5,
    name: "Chocolate Brownie",
    description: "Soft chocolate brownie served fresh.",
    price: 220,
    category: "Desserts",
    image: "",
    available: true,
    variations: [],
    addons: ["Vanilla Ice Cream"],
  },
];

const STORAGE_KEY = "mannan-restaurant-menu-v2";

function normalizeItems(items) {
  if (!Array.isArray(items)) return defaultMenuItems;
  return items.map((item) => ({
    ...item,
    available: item.available !== false,
    variations: Array.isArray(item.variations) ? item.variations : [],
    addons: Array.isArray(item.addons) ? item.addons : [],
    price: Number(item.price || 0),
  }));
}

function normalizeCategories(categories) {
  if (!Array.isArray(categories)) return defaultCategories;
  const withoutDuplicates = categories.filter(
    (category, index, all) =>
      category &&
      category.name &&
      all.findIndex(
        (candidate) =>
          candidate?.name?.toLowerCase() === category.name.toLowerCase()
      ) === index
  );
  return withoutDuplicates.some((category) => category.name === "All Items")
    ? withoutDuplicates
    : [{ id: "all-items", name: "All Items" }, ...withoutDuplicates];
}

export function MenuProvider({ children }) {
  const [menuItems, setMenuItems] = useState(defaultMenuItems);
  const [categories, setCategories] = useState(defaultCategories);
  const [loaded, setLoaded] = useState(false);

  // Load saved menu once after the browser is ready.
  useEffect(() => {
    try {
      const savedMenu = window.localStorage.getItem(STORAGE_KEY);
      if (savedMenu) {
        const parsed = JSON.parse(savedMenu);
        setMenuItems(normalizeItems(parsed.menuItems));
        setCategories(normalizeCategories(parsed.categories));
      }
    } catch (error) {
      console.error("Could not load saved menu:", error);
    } finally {
      setLoaded(true);
    }
  }, []);

  // Save only after initial loading, so defaults do not overwrite saved data.
  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ menuItems, categories })
      );
    } catch (error) {
      console.error("Could not save menu:", error);
    }
  }, [menuItems, categories, loaded]);

  // Keep another open browser tab in sync.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue);
        setMenuItems(normalizeItems(parsed.menuItems));
        setCategories(normalizeCategories(parsed.categories));
      } catch (error) {
        console.error("Could not sync menu between tabs:", error);
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return (
    <MenuContext.Provider
      value={{ menuItems, setMenuItems, categories, setCategories, loaded }}
    >
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error("useMenu must be used inside MenuProvider");
  }
  return context;
}
